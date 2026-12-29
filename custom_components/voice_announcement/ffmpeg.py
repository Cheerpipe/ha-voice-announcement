"""FFmpeg helpers for Voice Announcement."""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
import shutil
from time import perf_counter
from typing import Any

from homeassistant.core import HomeAssistant

from .const import MAX_FFMPEG_SECONDS, MAX_FFPROBE_SECONDS
from .exceptions import AudioConversionError, AudioProbeError, FFmpegUnavailableError

_LOGGER = logging.getLogger(__name__)

# For voices recorded without the browser's noise reduction and automatic gain.
_LEVEL_VOICE_FILTER = "highpass=f=80,afftdn=nr=12:nf=-50:tn=1,loudnorm=I=-16:TP=-1.5:LRA=11"


def find_ffmpeg() -> str | None:
    """Return the ffmpeg executable path if available. It reads the disk: use the executor."""
    return shutil.which("ffmpeg")


def find_ffprobe() -> str | None:
    """Return the ffprobe executable path if available. It reads the disk: use the executor."""
    return shutil.which("ffprobe")


def find_tools() -> tuple[str | None, str | None]:
    """Return the ffmpeg and ffprobe paths. It reads the disk: use the executor."""
    return find_ffmpeg(), find_ffprobe()


async def async_probe_audio(hass: HomeAssistant, input_path: Path) -> dict[str, Any] | None:
    """Inspect the first audio stream using ffprobe when available."""
    ffprobe = await hass.async_add_executor_job(find_ffprobe)
    if ffprobe is None:
        raise AudioProbeError("ffprobe executable was not found")
    started = perf_counter()
    _LOGGER.debug("Running ffprobe for Voice Announcement input %s", input_path.name)

    process = await asyncio.create_subprocess_exec(
        ffprobe,
        "-v",
        "error",
        "-select_streams",
        "a:0",
        "-show_entries",
        "stream=codec_name,channels,sample_rate,duration:format=format_name,duration",
        "-of",
        "json",
        str(input_path),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, stderr = await _communicate_with_timeout(
        process,
        MAX_FFPROBE_SECONDS,
        AudioProbeError("ffprobe timed out while validating audio"),
    )
    if process.returncode != 0:
        error = stderr.decode("utf-8", errors="replace").strip()
        raise AudioProbeError(error or "ffprobe failed to inspect audio")

    try:
        payload = json.loads(stdout.decode("utf-8", errors="replace"))
    except json.JSONDecodeError as err:
        raise AudioProbeError("ffprobe returned invalid JSON") from err

    streams = payload.get("streams")
    if not isinstance(streams, list) or not streams:
        raise AudioProbeError("ffprobe did not find an audio stream")

    stream = streams[0] if isinstance(streams[0], dict) else {}
    format_data = payload.get("format") if isinstance(payload.get("format"), dict) else {}
    result = {
        "codec_name": stream.get("codec_name"),
        "channels": stream.get("channels"),
        "sample_rate": stream.get("sample_rate"),
        "stream_duration": stream.get("duration"),
        "format_name": format_data.get("format_name"),
        "format_duration": format_data.get("duration"),
    }
    _LOGGER.debug(
        "ffprobe completed for Voice Announcement input %s in %sms "
        "(codec=%s, sample_rate=%s, channels=%s, format=%s)",
        input_path.name,
        round((perf_counter() - started) * 1000),
        result.get("codec_name"),
        result.get("sample_rate"),
        result.get("channels"),
        result.get("format_name"),
    )
    return result


async def async_convert_audio(
    hass: HomeAssistant,
    input_path: Path,
    output_path: Path,
    target: dict[str, Any],
    *,
    level_voice: bool = False,
) -> float | None:
    """Normalize an audio file to the requested output target and return its duration."""
    if level_voice:
        try:
            return await _async_convert(hass, input_path, output_path, target, _LEVEL_VOICE_FILTER)
        except AudioConversionError as err:
            # Some ffmpeg builds lack these filters, and a quiet message is better than none.
            _LOGGER.warning("Could not level a Voice Announcement recording: %s", err)
    return await _async_convert(hass, input_path, output_path, target)


async def _async_convert(
    hass: HomeAssistant,
    input_path: Path,
    output_path: Path,
    target: dict[str, Any],
    audio_filter: str | None = None,
) -> float | None:
    ffmpeg = await hass.async_add_executor_job(find_ffmpeg)
    if ffmpeg is None:
        raise FFmpegUnavailableError("ffmpeg executable was not found")

    started = perf_counter()
    _LOGGER.debug(
        "Running ffmpeg for Voice Announcement conversion "
        "(input=%s, output=%s, codec=%s, format=%s, sample_rate=%s, channels=%s, bitrate=%s)",
        input_path.name,
        output_path.name,
        target.get("codec"),
        target.get("ffmpeg_format"),
        target.get("sample_rate"),
        target.get("channels"),
        target.get("bitrate"),
    )

    command = [
        ffmpeg,
        "-hide_banner",
        "-loglevel",
        "error",
        "-nostdin",
        "-nostats",
        "-progress",
        "pipe:1",
        "-y",
        "-i",
        str(input_path),
        "-vn",
        "-sn",
        "-dn",
        "-ac",
        str(target["channels"]),
        "-ar",
        str(target["sample_rate"]),
        "-map_metadata",
        "-1",
        "-codec:a",
        str(target["ffmpeg_codec"]),
        "-b:a",
        str(target["bitrate"]),
    ]
    if audio_filter:
        command.extend(["-af", audio_filter])
    movflags = target.get("movflags")
    if movflags:
        command.extend(["-movflags", str(movflags)])
    command.extend(
        [
            "-f",
            str(target["ffmpeg_format"]),
            str(output_path),
        ]
    )

    process = await asyncio.create_subprocess_exec(
        *command,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, stderr = await _communicate_with_timeout(
        process,
        MAX_FFMPEG_SECONDS,
        AudioConversionError("ffmpeg timed out while converting audio"),
    )

    if process.returncode != 0:
        error = stderr.decode("utf-8", errors="replace").strip()
        raise AudioConversionError(error or "ffmpeg failed to convert audio")
    duration = _duration_from_progress(stdout)
    _LOGGER.debug(
        "ffmpeg completed for Voice Announcement conversion in %sms "
        "(input=%s, output=%s, duration=%s)",
        round((perf_counter() - started) * 1000),
        input_path.name,
        output_path.name,
        duration,
    )
    return duration


def _duration_from_progress(stdout: bytes) -> float | None:
    """Return the length of the converted audio from ffmpeg's progress report."""
    for line in reversed(stdout.decode("utf-8", errors="replace").splitlines()):
        key, _, value = line.partition("=")
        if key == "out_time_us":
            try:
                duration = int(value) / 1_000_000
            except ValueError:
                return None
            return duration if duration > 0 else None
    return None


async def _communicate_with_timeout(
    process: asyncio.subprocess.Process,
    timeout_seconds: int,
    timeout_error: Exception,
) -> tuple[bytes, bytes]:
    """Wait for a subprocess with a hard timeout and guaranteed cleanup."""
    try:
        async with asyncio.timeout(timeout_seconds):
            return await process.communicate()
    except TimeoutError as err:
        process.kill()
        await process.communicate()
        raise timeout_error from err
    except asyncio.CancelledError:
        process.kill()
        await process.wait()
        raise
