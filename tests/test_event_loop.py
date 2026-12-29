"""Checks that the integration never looks at the disk from the event loop."""

from __future__ import annotations

from datetime import timedelta
from pathlib import Path
import shutil
import threading

import aiohttp
from homeassistant.components.media_source import async_browse_media, async_resolve_media
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant.common import async_fire_time_changed, async_mock_service

from custom_components.voice_announcement.const import (
    DATA_STORE,
    DOMAIN,
    FFMPEG_CHECK_INTERVAL_SECONDS,
    UPLOAD_URL,
)


@pytest.fixture
def disk_checks(monkeypatch) -> list[tuple[str, bool]]:
    """Record each disk check, and whether it ran in the event loop's thread."""
    loop_thread = threading.get_ident()
    checks: list[tuple[str, bool]] = []
    which, is_file = shutil.which, Path.is_file

    def _which(cmd, *args, **kwargs):
        if cmd in ("ffmpeg", "ffprobe"):
            checks.append((cmd, threading.get_ident() == loop_thread))
        return which(cmd, *args, **kwargs)

    def _is_file(self, *args, **kwargs):
        if DOMAIN in self.parts and self.suffix == ".mp3":
            checks.append(("media", threading.get_ident() == loop_thread))
        return is_file(self, *args, **kwargs)

    monkeypatch.setattr(shutil, "which", _which)
    monkeypatch.setattr(Path, "is_file", _is_file)
    return checks


async def test_disk_checks_stay_out_of_the_event_loop(
    hass, disk_checks, setup_integration, hass_client, wav_bytes
) -> None:
    """Setup, the hourly check, uploads and every way to play use the executor."""

    def _assert_checked(*expected: str) -> None:
        assert {name for name, _in_loop in disk_checks} >= set(expected)
        assert not [name for name, in_loop in disk_checks if in_loop]
        disk_checks.clear()

    _assert_checked("ffmpeg", "ffprobe")

    async_fire_time_changed(
        hass, dt_util.utcnow() + timedelta(seconds=FFMPEG_CHECK_INTERVAL_SECONDS + 1)
    )
    await hass.async_block_till_done()
    _assert_checked("ffmpeg", "ffprobe")

    client = await hass_client()
    form = aiohttp.FormData()
    form.add_field("file", wav_bytes, filename="announcement.wav", content_type="audio/wav")
    form.add_field("entity_id", "media_player.kitchen")
    form.add_field("mime_type", "audio/wav")
    form.add_field("duration", "1")
    response = await client.post(UPLOAD_URL, data=form)
    assert response.status == 200, await response.text()
    body = await response.json()
    await hass.async_block_till_done()
    _assert_checked("ffmpeg", "ffprobe")

    assert (await client.get(body["url"])).status == 200
    _assert_checked("media")

    await async_resolve_media(hass, body["media_source_id"], None)
    _assert_checked("media")

    browsed = await async_browse_media(hass, f"media-source://{DOMAIN}")
    assert [child.identifier for child in browsed.children] == [body["recording_id"]]
    _assert_checked("media")

    calls = async_mock_service(hass, "media_player", "play_media")
    await hass.services.async_call(
        DOMAIN,
        "play",
        {"recording_id": body["recording_id"], "entity_id": "media_player.kitchen"},
        blocking=True,
    )
    assert len(calls) == 1
    _assert_checked("media")


async def test_recordings_without_a_file_are_not_offered(
    hass, setup_integration, hass_client, wav_bytes
) -> None:
    """A recording whose file is gone is neither listed nor served."""
    client = await hass_client()
    form = aiohttp.FormData()
    form.add_field("file", wav_bytes, filename="announcement.wav", content_type="audio/wav")
    form.add_field("entity_id", "media_player.kitchen")
    form.add_field("mime_type", "audio/wav")
    form.add_field("duration", "1")
    body = await (await client.post(UPLOAD_URL, data=form)).json()
    store = hass.data[DOMAIN][DATA_STORE]
    await store.async_delete_file(await store.async_get_media_file(body["recording_id"]))

    browsed = await async_browse_media(hass, f"media-source://{DOMAIN}")
    assert not browsed.children
    assert (await client.get(body["url"])).status == 404
