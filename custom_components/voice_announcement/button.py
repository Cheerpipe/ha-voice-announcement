"""Buttons for Voice Announcement."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import Unauthorized, UnknownUser
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .activity import VoiceAnnouncementActivity
from .const import AUTO_CLEANUP_KEEP_DAYS, DATA_ACTIVITY, DOMAIN
from .entity import VoiceAnnouncementEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up Voice Announcement buttons."""
    activity: VoiceAnnouncementActivity = hass.data[DOMAIN][DATA_ACTIVITY]
    async_add_entities(
        [
            CleanupButton(entry, activity, "cleanup"),
            DeleteLastButton(entry, activity, "delete_last"),
        ]
    )


class AdminButton(VoiceAnnouncementEntity, ButtonEntity):
    """A button that deletes recordings, so it asks for the same rights as the actions."""

    async def _async_check_admin(self) -> None:
        """Raise if a user without admin rights pressed the button."""
        context = self._context
        if context is None or context.user_id is None:
            return
        user = await self.hass.auth.async_get_user(context.user_id)
        if user is None:
            raise UnknownUser(context=context)
        if not user.is_admin:
            raise Unauthorized(context=context)


class CleanupButton(AdminButton):
    """Delete recordings older than the default retention period."""

    _attr_translation_key = "cleanup"
    _attr_entity_category = EntityCategory.CONFIG

    async def async_press(self) -> None:
        """Run the cleanup."""
        await self._async_check_admin()
        await self._activity.store.async_cleanup(AUTO_CLEANUP_KEEP_DAYS, trigger="button")


class DeleteLastButton(AdminButton):
    """Delete the most recent recording."""

    _attr_translation_key = "delete_last"
    _attr_entity_category = EntityCategory.CONFIG

    @property
    def available(self) -> bool:
        """Return whether there is a recording to delete."""
        return bool(self._activity.store.recordings)

    async def async_press(self) -> None:
        """Delete the latest recording."""
        await self._async_check_admin()
        if (recording := self._activity.store.latest_recording()) is not None:
            await self._activity.store.async_delete_recording(
                str(recording.get("id")), reason="button"
            )
