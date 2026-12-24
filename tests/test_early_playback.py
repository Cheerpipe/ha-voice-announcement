"""Tests for playing a recording while it is still being converted."""

from __future__ import annotations

import asyncio
import json
from unittest.mock import patch

import aiohttp
from homeassistant.components.media_source import async_resolve_media
from homeassistant.core import ServiceCall
from homeassistant.exceptions import HomeAssistantError
import pytest
from pytest_homeassistant.common import async_capture_events

from custom_components.voice_announcement import ffmpeg as ffmpeg_module, upload as upload_module
from custom_components.voice_announcement.const import (
    DATA_ACTIVITY,
    DATA_STORE,
    DOMAIN,
    EVENT_PLAYBACK_FINISHED,
    EVENT_PLAYBACK_STARTED,
    UPLOAD_URL,
)

HOMEPOD = "media_player.homepod"
STATUS = "sensor.voice_announcement_status"
HOMEPOD_PLAYING = "binary_sensor.voice_announcement_playing_on_homepod"


def _form(audio: bytes, **fields: str) -> aiohttp.FormData:
    form = aiohttp.FormData()
    values = {
        "entity_id": HOMEPOD,
        "play": "true",
        "announce": "true",
        "mime_type": "audio/wav",
        "duration": "2.4",
        **fields,
    }
    for name, value in values.items():
        form.add_field(name, value)
    form.add_field("file", audio, filename="announcement.wav", content_type="audio/wav")
    return form


class Speaker:
    """A speaker that connects, plays the file and only then answers, like a HomePod."""

    def __init__(self, hass, *, needs_file: bool = False) -> None:
        self.hass = hass
        self.calls: list[ServiceCall] = []
        self.requested = asyncio.Event()
        self.finish = asyncio.Event()
        self.needs_file = needs_file
        self.cancelled = False
        hass.states.async_set(HOMEPOD, "idle", {"friendly_name": "HomePod"})
        hass.services.async_register("media_player", "play_media", self.play)

    async def play(self, call: ServiceCall) -> None:
        self.calls.append(call)
        media = await async_resolve_media(self.hass, call.data["media_content_id"], HOMEPOD)
        self.requested.set()
        if self.needs_file and not media.path.exists():
            raise HomeAssistantError("no such file")
        try:
            await self.finish.wait()
        except asyncio.CancelledError:
            self.cancelled = True
            raise


@pytest.fixture
def slow_conversion():
    """Hold the conversion until the test releases it."""
    release = asyncio.Event()
    real_convert = ffmpeg_module.async_convert_audio

    async def convert(*args, **kwargs):
        await release.wait()
        return await real_convert(*args, **kwargs)

    with patch.object(upload_module, "async_convert_audio", convert):
        yield release


async def _play(hass, recording_id: str, **data) -> dict:
    return await hass.services.async_call(
        DOMAIN,
        "play",
        {"entity_id": HOMEPOD, "recording_id": recording_id, **data},
        blocking=True,
        return_response=True,
    )


async def test_speaker_connects_during_the_conversion(
    hass, hass_client, setup_integration, wav_bytes, slow_conversion
) -> None:
    """The speaker is asked to play before the file exists, and only once."""
    speaker = Speaker(hass)
    started = async_capture_events(hass, EVENT_PLAYBACK_STARTED)
    finished = async_capture_events(hass, EVENT_PLAYBACK_FINISHED)
    client = await hass_client()
    upload = asyncio.ensure_future(client.post(UPLOAD_URL, data=_form(wav_bytes)))
    await asyncio.wait_for(speaker.requested.wait(), 5)
    assert not upload.done()
    assert not started
    assert hass.states.get(STATUS).state == "processing"

    # Its request for the file waits for the conversion instead of failing.
    store = hass.data[DOMAIN][DATA_STORE]
    recording_id = next(iter(store.pending))
    media = asyncio.ensure_future(client.get(f"/api/voice_announcement/media/{recording_id}.mp3"))
    await asyncio.sleep(0.05)
    assert not media.done()

    slow_conversion.set()
    body = await (await upload).json()
    response = await media
    assert response.status == 200
    assert len(await response.read()) > 1000
    assert not store.pending
    assert started[0].data["recording_id"] == recording_id == body["recording_id"]

    # The card's request joins the playback in progress.
    play = asyncio.ensure_future(_play(hass, recording_id))
    hass.states.async_set(HOMEPOD, "playing", {"friendly_name": "HomePod"})
    await hass.async_block_till_done()
    assert hass.states.get(HOMEPOD_PLAYING).state == "on"
    assert not play.done()
    hass.states.async_set(HOMEPOD, "idle", {"friendly_name": "HomePod"})
    await hass.async_block_till_done()
    assert hass.states.get(HOMEPOD_PLAYING).state == "off"
    assert finished[0].data["end_reason"] == "speaker_stopped"

    speaker.finish.set()
    assert (await play)["recording_id"] == recording_id
    assert len(speaker.calls) == 1

    # Later requests play it again.
    await _play(hass, recording_id)
    assert len(speaker.calls) == 2
    await hass.async_block_till_done()


async def test_speaker_that_was_too_fast_is_asked_again(
    hass, hass_client, setup_integration, wav_bytes, slow_conversion
) -> None:
    """A speaker that opened the file before it existed gets a second chance."""
    speaker = Speaker(hass, needs_file=True)
    speaker.finish.set()
    client = await hass_client()
    upload = asyncio.ensure_future(client.post(UPLOAD_URL, data=_form(wav_bytes)))
    await asyncio.wait_for(speaker.requested.wait(), 5)
    await asyncio.sleep(0)
    slow_conversion.set()
    body = await (await upload).json()

    assert (await _play(hass, body["recording_id"]))["recording_id"] == body["recording_id"]
    assert len(speaker.calls) == 2
    assert hass.data[DOMAIN][DATA_ACTIVITY].failed_playbacks == 0


async def test_invalid_audio_hangs_up(hass, hass_client, setup_integration, wav_bytes) -> None:
    """If the upload turns out to be invalid, the speaker is released and nothing is kept."""
    speaker = Speaker(hass)
    started = async_capture_events(hass, EVENT_PLAYBACK_STARTED)
    client = await hass_client()
    response = await client.post(UPLOAD_URL, data=_form(b"RIFF\0\0\0\0WAVE" + b"junk" * 50))
    assert response.status == 415
    await hass.async_block_till_done()
    store = hass.data[DOMAIN][DATA_STORE]
    assert not store.pending
    assert not store.recordings
    assert not list(store.media_path.iterdir())
    assert not list(store.temp_path.iterdir())
    assert not started
    assert speaker.cancelled or not speaker.calls


@pytest.mark.parametrize(
    "fields",
    [
        {"play": "false"},
        {
            "audio_policy": json.dumps(
                {"transcoding": "auto", "output_passthrough_rules": [{"mime_type": "audio/wav"}]}
            )
        },
    ],
)
async def test_not_played_early(hass, hass_client, setup_integration, wav_bytes, fields) -> None:
    """Uploads that don't ask for it, or may be served as they are, wait for the play service."""
    speaker = Speaker(hass)
    client = await hass_client()
    response = await client.post(UPLOAD_URL, data=_form(wav_bytes, **fields))
    assert response.status == 200
    await hass.async_block_till_done()
    assert not speaker.calls


async def test_auto_mode_plays_early_when_it_has_to_convert(
    hass, hass_client, setup_integration, wav_bytes
) -> None:
    """Without a rule for the recorded format, auto mode converts too, so it doesn't wait."""
    speaker = Speaker(hass)
    speaker.finish.set()
    client = await hass_client()
    policy = json.dumps({"transcoding": "auto", "output_profile": "homepod"})
    response = await client.post(UPLOAD_URL, data=_form(wav_bytes, audio_policy=policy))
    assert (await response.json())["was_transcoded"] is True
    await hass.async_block_till_done()
    assert len(speaker.calls) == 1


async def test_other_speakers_start_their_own_playback(
    hass, hass_client, setup_integration, wav_bytes
) -> None:
    """A request for different speakers doesn't join the one in progress."""
    speaker = Speaker(hass)
    speaker.finish.set()
    client = await hass_client()
    body = await (await client.post(UPLOAD_URL, data=_form(wav_bytes))).json()
    await _play(hass, body["recording_id"], entity_id="media_player.office")
    assert [call.data["entity_id"] for call in speaker.calls] == [HOMEPOD, "media_player.office"]


async def test_failed_speaker_is_reported(hass, hass_client, setup_integration, wav_bytes) -> None:
    """The card still hears about a speaker that refuses to play."""

    async def refuse(call: ServiceCall) -> None:
        raise HomeAssistantError("speaker offline")

    hass.services.async_register("media_player", "play_media", refuse)
    client = await hass_client()
    body = await (await client.post(UPLOAD_URL, data=_form(wav_bytes))).json()
    with pytest.raises(HomeAssistantError):
        await _play(hass, body["recording_id"])
    assert hass.data[DOMAIN][DATA_ACTIVITY].failed_playbacks == 1


async def test_duration_and_client_timings(hass, hass_client, setup_integration, wav_bytes) -> None:
    """The stored length is the real one, and the card's timings are kept if they make sense."""
    timings = {"microphone_ms": 120, "first_audio_ms": 1300, "stop_ms": -4, "other": 1}
    client = await hass_client()
    response = await client.post(
        UPLOAD_URL, data=_form(wav_bytes, play="false", client_timings=json.dumps(timings))
    )
    body = await response.json()
    recording = hass.data[DOMAIN][DATA_STORE].get(body["recording_id"])
    assert recording["duration"] == pytest.approx(1, abs=0.1)
    await hass.async_block_till_done()
    attributes = hass.states.get("sensor.voice_announcement_last_processing_time").attributes
    assert attributes["microphone_ms"] == 120
    assert attributes["first_audio_ms"] == 1300
    assert "stop_ms" not in attributes
    assert "other" not in attributes


async def test_music_playing_before_is_not_the_announcement(
    hass, hass_client, setup_integration, wav_bytes
) -> None:
    """A speaker already playing something it doesn't name isn't taken for the announcement."""
    speaker = Speaker(hass)
    speaker.finish.set()
    hass.states.async_set(HOMEPOD, "playing", {"friendly_name": "HomePod"})
    client = await hass_client()
    body = await (await client.post(UPLOAD_URL, data=_form(wav_bytes))).json()
    await _play(hass, body["recording_id"])
    activity = hass.data[DOMAIN][DATA_ACTIVITY]
    job = activity.target_job(HOMEPOD)
    assert job is not None
    assert not job.seen_playing
