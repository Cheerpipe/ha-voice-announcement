"""Tests for recordings made without the browser's voice processing."""

from __future__ import annotations

import io
import json
import re
import subprocess
from unittest.mock import patch
import wave

import aiohttp
import pytest

from custom_components.voice_announcement import ffmpeg as ffmpeg_module
from custom_components.voice_announcement.const import DATA_STORE, DOMAIN, UPLOAD_URL


@pytest.fixture
def quiet_wav(wav_bytes) -> bytes:
    """Return the test tone 30 dB quieter."""
    with wave.open(io.BytesIO(wav_bytes)) as source:
        params, frames = source.getparams(), source.readframes(source.getnframes())
    samples = memoryview(frames).cast("h")
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as handle:
        handle.setparams(params)
        handle.writeframes(
            b"".join(int(x / 32).to_bytes(2, "little", signed=True) for x in samples)
        )
    return buffer.getvalue()


def _loudness(path) -> float:
    result = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(re.search(r"mean_volume: (-?[\d.]+) dB", result.stderr)[1])


async def _upload(hass, hass_client, audio: bytes, **fields: str):
    form = aiohttp.FormData()
    for name, value in {"entity_id": "media_player.x", "duration": "1", **fields}.items():
        form.add_field(name, value)
    form.add_field("mime_type", "audio/wav")
    form.add_field("file", audio, filename="a.wav", content_type="audio/wav")
    client = await hass_client()
    response = await client.post(UPLOAD_URL, data=form)
    assert response.status == 200, await response.text()
    body = await response.json()
    path = await hass.data[DOMAIN][DATA_STORE].async_get_media_file(body["recording_id"])
    return body, await hass.async_add_executor_job(_loudness, path)


async def test_raw_audio_is_leveled(hass, hass_client, setup_integration, quiet_wav) -> None:
    """A quiet voice gets louder only if the browser didn't process it."""
    _, processed = await _upload(hass, hass_client, quiet_wav)
    _, leveled = await _upload(hass, hass_client, quiet_wav, raw_audio="true")
    assert leveled > processed + 15


async def test_raw_audio_is_always_converted(
    hass, hass_client, setup_integration, quiet_wav
) -> None:
    """Auto mode can't serve a raw recording as it is."""
    policy = {"transcoding": "auto", "output_passthrough_rules": [{"mime_type": "audio/wav"}]}
    body, _ = await _upload(
        hass, hass_client, quiet_wav, raw_audio="true", audio_policy=json.dumps(policy)
    )
    assert body["was_transcoded"] is True


async def test_missing_filters_dont_lose_the_message(
    hass, hass_client, setup_integration, quiet_wav
) -> None:
    """If ffmpeg can't level the voice, it's converted as it is."""
    with patch.object(ffmpeg_module, "_LEVEL_VOICE_FILTER", "no_such_filter"):
        body, _ = await _upload(hass, hass_client, quiet_wav, raw_audio="true")
    assert body["was_transcoded"] is True
