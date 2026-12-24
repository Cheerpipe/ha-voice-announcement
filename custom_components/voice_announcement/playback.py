"""Send announcements to media players, also while their audio is still being converted."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import logging
from time import monotonic
from typing import Any

from homeassistant.components.media_player import (
    DOMAIN as MEDIA_PLAYER_DOMAIN,
    MediaPlayerEntityFeature,
)
from homeassistant.const import ATTR_ENTITY_ID, ATTR_SUPPORTED_FEATURES, STATE_PLAYING
from homeassistant.core import Context, HomeAssistant, callback

from .activity import ActivityJob, VoiceAnnouncementActivity
from .const import (
    DATA_EARLY_PLAYBACKS,
    DOMAIN,
    EARLY_PLAYBACK_JOIN_SECONDS,
    EARLY_PLAYBACK_RETRY_MARGIN_SECONDS,
    MEDIA_SOURCE_URI_PREFIX,
    TYPE_VOICE,
)

_LOGGER = logging.getLogger(__name__)

# media_player.play_media and its fields. Home Assistant 2027.1 deprecates its own constants
# for these, and the enums that replace them only exist since 2026.11.
SERVICE_PLAY_MEDIA = "play_media"
ATTR_MEDIA_ANNOUNCE = "announce"
ATTR_MEDIA_CONTENT_ID = "media_content_id"
ATTR_MEDIA_CONTENT_TYPE = "media_content_type"


@callback
def async_playing_speakers(hass: HomeAssistant, targets: list[str]) -> set[str]:
    """Return the speakers that are already playing something."""
    return {
        target
        for target in targets
        if (state := hass.states.get(target)) is not None and state.state == STATE_PLAYING
    }


async def async_play_on(
    hass: HomeAssistant, target: str, media_content_id: str, *, announce: bool, context: Context
) -> None:
    """Ask one speaker to play, and log how long it took to answer."""
    state = hass.states.get(target)
    features = int(state.attributes.get(ATTR_SUPPORTED_FEATURES, 0)) if state else 0
    data: dict[str, Any] = {
        ATTR_ENTITY_ID: target,
        ATTR_MEDIA_CONTENT_ID: media_content_id,
        ATTR_MEDIA_CONTENT_TYPE: "music",
    }
    # Announce mode is only requested where the speaker supports it.
    if announce and features & MediaPlayerEntityFeature.MEDIA_ANNOUNCE:
        data[ATTR_MEDIA_ANNOUNCE] = True
    started = monotonic()
    outcome = "failed"
    try:
        await hass.services.async_call(
            MEDIA_PLAYER_DOMAIN, SERVICE_PLAY_MEDIA, data, blocking=True, context=context
        )
        outcome = "ok"
    finally:
        # Some speakers only answer once the audio has ended, for example over AirPlay.
        _LOGGER.debug(
            "Voice Announcement play_media returned (target=%s, result=%s, took_ms=%s)",
            target,
            outcome,
            round((monotonic() - started) * 1000),
        )


async def async_play_on_all(
    hass: HomeAssistant,
    targets: list[str],
    media_content_id: str,
    *,
    announce: bool,
    context: Context,
) -> dict[str, str]:
    """Ask every speaker to play at once and return the errors by speaker."""
    results = await asyncio.gather(
        *(
            async_play_on(hass, target, media_content_id, announce=announce, context=context)
            for target in targets
        ),
        return_exceptions=True,
    )
    return {
        target: _error_text(result)
        for target, result in zip(targets, results, strict=True)
        if isinstance(result, BaseException)
    }


@dataclass
class EarlyPlayback:
    """A recording sent to its speakers before its audio is ready.

    Connecting to a speaker can take a second, so it overlaps with the conversion. The
    speakers get the file once it is complete: see PendingRecording.
    """

    hass: HomeAssistant
    activity: VoiceAnnouncementActivity
    recording_id: str
    targets: list[str]
    announce: bool
    context: Context
    user: Any
    started: float = field(default_factory=monotonic)
    _was_playing: set[str] = field(default_factory=set)
    _calls: dict[str, asyncio.Task[None]] = field(default_factory=dict)
    _ready_at: float | None = None
    _failed_at: dict[str, float] = field(default_factory=dict)
    _outcome: asyncio.Task[tuple[ActivityJob, dict[str, str]]] | None = None

    @property
    def expired(self) -> bool:
        """Return whether a later request to play should start over."""
        return monotonic() - self.started > EARLY_PLAYBACK_JOIN_SECONDS

    @callback
    def async_start(self) -> None:
        """Start connecting to the speakers."""
        self._was_playing = async_playing_speakers(self.hass, self.targets)
        for target in self.targets:
            self._calls[target] = self.hass.async_create_background_task(
                self._async_call(target), f"voice_announcement_early_play_{target}"
            )

    async def _async_call(self, target: str) -> None:
        try:
            await async_play_on(
                self.hass,
                target,
                f"{MEDIA_SOURCE_URI_PREFIX}/{self.recording_id}",
                announce=self.announce,
                context=self.context,
            )
        except Exception:
            self._failed_at[target] = monotonic()
            raise

    @callback
    def async_confirm(self, duration: float) -> None:
        """Track the announcement, now that its audio is ready."""
        self._ready_at = monotonic()
        job = self.activity.async_playback_started(
            announcement_type=TYPE_VOICE,
            targets=self.targets,
            duration=duration,
            user=self.user,
            recording_id=self.recording_id,
            was_playing=self._was_playing,
            requested=self.started,
        )
        early = self.hass.data[DOMAIN][DATA_EARLY_PLAYBACKS]
        for recording_id in [key for key, playback in early.items() if playback.expired]:
            del early[recording_id]
        early[self.recording_id] = self
        self._outcome = self.hass.async_create_background_task(
            self._async_finish(job), "voice_announcement_early_playback"
        )

    async def _async_finish(self, job: ActivityJob) -> tuple[ActivityJob, dict[str, str]]:
        await self.activity.async_register_speakers(self.targets)
        results = await asyncio.gather(*self._calls.values(), return_exceptions=True)
        failures = {
            target: _error_text(result)
            for target, result in zip(self._calls, results, strict=True)
            if isinstance(result, BaseException)
        }
        # A speaker that failed before it could have the audio may just have asked too soon.
        deadline = (self._ready_at or 0) + EARLY_PLAYBACK_RETRY_MARGIN_SECONDS
        retry = [target for target in failures if self._failed_at.get(target, 0) <= deadline]
        if retry:
            _LOGGER.debug(
                "Voice Announcement speakers failed before the audio was ready; asking again "
                "(recording_id=%s, targets=%s, errors=%s)",
                self.recording_id,
                ",".join(retry),
                "; ".join(failures[target] for target in retry),
            )
            failures = {target: err for target, err in failures.items() if target not in retry}
            failures |= await async_play_on_all(
                self.hass,
                retry,
                f"{MEDIA_SOURCE_URI_PREFIX}/{self.recording_id}",
                announce=self.announce,
                context=self.context,
            )
        self.activity.async_playback_dispatched(job, failures, elapsed=monotonic() - self.started)
        async_log_failures(TYPE_VOICE, failures)
        return job, failures

    async def async_result(self) -> tuple[ActivityJob, dict[str, str]]:
        """Wait for the speakers to answer. Giving up on it doesn't stop them."""
        assert self._outcome is not None
        return await asyncio.shield(self._outcome)

    async def async_cancel(self) -> None:
        """Hang up on the speakers, because there will be no audio."""
        tasks = [*self._calls.values(), *([self._outcome] if self._outcome else [])]
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


@callback
def async_take_early_playback(
    hass: HomeAssistant, recording_id: str, targets: list[str], *, announce: bool
) -> EarlyPlayback | None:
    """Return the playback that an upload already started, once, if it is the same request."""
    early: dict[str, EarlyPlayback] = hass.data[DOMAIN][DATA_EARLY_PLAYBACKS]
    playback = early.get(recording_id)
    if playback is None or playback.announce != announce or set(playback.targets) != set(targets):
        return None
    del early[recording_id]
    return None if playback.expired else playback


@callback
def async_log_failures(announcement_type: str, failures: dict[str, str]) -> None:
    """Warn about the speakers that couldn't play."""
    for target, error in failures.items():
        _LOGGER.warning(
            "Voice Announcement could not play on a speaker (target=%s, type=%s, error=%s)",
            target,
            announcement_type,
            error,
        )


def _error_text(error: BaseException) -> str:
    return str(error) or type(error).__name__
