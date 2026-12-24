const VOICE_ANNOUNCEMENT_TAG = "voice-announcement-card";
const VOICE_ANNOUNCEMENT_BADGE_TAG = "voice-announcement-badge";
const EDITOR_TAG = "voice-announcement-card-editor";
const DOCUMENTATION_URL = "https://github.com/Cheerpipe/ha-voice-announcement";

const DEFAULT_CONFIG = {
  layout: "horizontal",
  recording_mode: "hold",
  selection_mode: "multiple",
  max_duration: 30,
  min_duration: 0.5,
  auto_play: true,
  announce: true,
  tts_cache: true,
  show_timer: true,
  show_text: false,
  playback_start_delay: 2,
  microphone_icon: "mdi:microphone",
  speaker_icon: "mdi:volume-high",
  active_color: "red",
  input_profile: "default",
  output_profile: "default",
  transcoding: "always",
  button_css: "",
  status_css: "",
  timer_css: "",
  text_css: "",
};

const INPUT_PROFILES = {
  default: ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"],
  chrome: ["audio/mp4", "audio/webm;codecs=opus", "audio/ogg;codecs=opus"],
  safari: ["audio/mp4", "audio/webm;codecs=opus", "audio/ogg;codecs=opus"],
};
const INPUT_MIME_OPTIONS = [
  "audio/webm;codecs=opus",
  "audio/mp4",
  "audio/ogg;codecs=opus",
  "audio/wav",
  "audio/mpeg",
];
const OUTPUT_PROFILES = ["default", "homepod", "google_home", "custom"];
const TRANSCODING_MODES = ["always", "auto", "never"];
const RECORDING_MODES = ["hold", "toggle"];
const SELECTION_MODES = ["multiple", "single"];
const CARD_LAYOUTS = ["horizontal", "vertical", "wide", "composer", "tabs"];
const TEXT_LAYOUTS = ["composer", "tabs"];
const TARGET_STYLES = ["row", "grid", "segmented", "menu"];
const LAYOUT_TARGET_STYLES = { vertical: "grid", wide: "segmented" };
const TRANSCODE_FIELDS = {
  transcode_codec: { key: "codec", options: ["mp3", "aac"] },
  transcode_bitrate: { key: "bitrate", options: ["32k", "48k", "64k", "96k", "128k", "160k", "192k"] },
  transcode_sample_rate: { key: "sample_rate", options: ["16000", "22050", "24000", "32000", "44100", "48000"] },
  transcode_channels: { key: "channels", options: ["1", "2"] },
};
const MEDIA_ANNOUNCE_FEATURE = 1048576;
const MAX_TARGETS = 20;
const UPLOAD_ERRORS = {
  400: "error.rejected",
  401: "error.forbidden",
  403: "error.forbidden",
  413: "error.too_large",
  415: "error.format",
  429: "error.rate_limit",
  503: "error.unavailable",
};
const MAX_MESSAGE_LENGTH = 300;
const TTS_CHARS_PER_SECOND = 14;

const AUDIO_BITS_PER_SECOND = 48000;
const RECORDING_TIMESLICE_MS = 250;
const RECORDING_STOP_TIMEOUT_MS = 5000;
const FALLBACK_SAMPLE_RATE = 16000;
const FALLBACK_BUFFER_SIZE = 4096;
// Microphones can take over a second to deliver sound after the browser says they're on.
const MICROPHONE_READY_TIMEOUT_MS = 4000;
// Accepts a microphone once its recording has had data for this long: a short time if its sound
// can't be measured, and longer if it's measured and silent.
const MICROPHONE_UNMEASURED_MS = 300;
const MICROPHONE_SILENCE_MS = 1000;
const MICROPHONE_POLL_MS = 20;
const PLAYBACK_STATUS_MIN_MS = 1000;
const PLAYBACK_POLL_MS = 100;
const UI_YIELD_MAX_MS = 50;
const PLAYBACK_START_TIMEOUT_MS = 30000;
// How long a speaker may keep playing past the expected end before the card stops waiting.
const PLAYBACK_OVERRUN_MS = 5000;
// Microphone loudness, in dBFS, at which the glow is off and at its largest. The browser's
// automatic gain brings a normal voice up to between -25 and -7.
const LEVEL_MIN_DB = -50;
const LEVEL_MAX_DB = -5;
// How much quieter a voice is without that automatic gain.
const RAW_LEVEL_OFFSET_DB = 15;
// Above 1, sets loud sounds further apart from quiet ones.
const LEVEL_CURVE = 1.5;
// The glow rises quickly with the voice and falls more slowly, so it doesn't flicker.
const LEVEL_ATTACK_MS = 40;
const LEVEL_RELEASE_MS = 120;
// The halo behind it swells with the voice and lingers, fading out slowly in the silences.
const HALO_ATTACK_MS = 90;
const HALO_RELEASE_MS = 700;
const PLAYBACK_STATUS_PADDING_MS = 500;
const ERROR_STATUS_MS = 5000;
const CANCEL_SLIDE_PX = 24;
const UPLOAD_TIMEOUT_MS = 60000;
const RESPONSE_BODY_TIMEOUT_MS = 10000;
const MAX_ERROR_LENGTH = 120;

const MAX_CUSTOM_CSS_LENGTH = 2000;
const BLOCKED_INLINE_CSS_PATTERN =
  /(?:@import|url\s*\(|image-set\s*\(|expression\s*\(|javascript\s*:|data\s*:|vbscript\s*:|behavior\s*:|-moz-binding|<\/style|<|>)/i;
const SAFE_BUTTON_CSS_PROPERTIES = new Set([
  "animation",
  "animation-delay",
  "animation-direction",
  "animation-duration",
  "animation-fill-mode",
  "animation-iteration-count",
  "animation-name",
  "animation-timing-function",
  "background",
  "background-color",
  "border",
  "border-color",
  "border-radius",
  "border-style",
  "border-width",
  "box-shadow",
  "color",
  "filter",
  "opacity",
  "outline",
  "outline-color",
  "outline-offset",
  "outline-style",
  "outline-width",
  "text-shadow",
  "transform",
]);
const SAFE_STATUS_CSS_PROPERTIES = new Set([
  "color",
  "display",
  "font",
  "font-family",
  "font-feature-settings",
  "font-size",
  "font-style",
  "font-variant",
  "font-variant-numeric",
  "font-weight",
  "letter-spacing",
  "line-height",
  "margin",
  "opacity",
  "padding",
  "text-align",
  "text-shadow",
  "text-transform",
  "visibility",
  "white-space",
]);
const SAFE_TEXT_CSS_PROPERTIES = new Set([
  ...SAFE_STATUS_CSS_PROPERTIES,
  "align-content",
  "align-items",
  "gap",
  "justify-content",
  "justify-items",
]);

const STRINGS = {
  en: {
    "card.hold": "Hold to talk",
    "card.toggle": "Tap to talk",
    "card.choose_target": "Choose a speaker",
    "card.starting": "Getting ready…",
    "card.release": "Release to send",
    "card.tap_send": "Tap to send",
    "card.finishing": "Finishing…",
    "card.sending": "Sending…",
    "card.starting_playback": "Starting playback…",
    "card.playing": "Playing on {target}",
    "card.sent": "Sent",
    "card.speakers": "{count} speakers",
    "card.all": "All",
    "card.cancel": "Cancel",
    "card.cancelled": "Cancelled",
    "card.none": "None",
    "card.announce": "Announce",
    "card.playing_short": "Playing",
    "card.aria": "Record a voice announcement",
    "card.targets_aria": "Speakers",
    "card.idle_message": "Send a message",
    "card.placeholder": "Type a message",
    "card.placeholder_hold": "Type, or hold the mic to talk",
    "card.placeholder_toggle": "Type, or tap the mic to talk",
    "card.speaking": "Speaking on {target}",
    "card.send": "Send",
    "card.write": "Type a message",
    "card.tab_voice": "Voice",
    "card.tab_text": "Text",
    "card.quick_aria": "Quick messages",
    "error.unsupported": "This browser can't record audio",
    "error.insecure": "Microphone access needs HTTPS",
    "error.mic_denied": "Microphone access was denied",
    "error.no_mic": "No microphone found",
    "error.start": "Couldn't start recording",
    "error.stop": "Couldn't stop recording",
    "error.too_short": "Recording too short",
    "error.empty": "The recording is empty",
    "error.send": "Couldn't send the announcement",
    "error.no_api": "Home Assistant isn't connected",
    "error.timeout": "The server took too long to respond",
    "error.play": "Couldn't play on the speakers",
    "error.rejected": "The server rejected the recording",
    "error.forbidden": "You aren't allowed to use these speakers",
    "error.too_large": "The recording is too long",
    "error.format": "This browser's audio format isn't supported",
    "error.rate_limit": "Too many messages. Try again in a minute",
    "error.unavailable": "Audio conversion isn't available on the server",
    "config.invalid": "Invalid card configuration",
    "config.entities": "Add at least one media player under entities",
    "config.max_targets": "You can add up to {count} speakers",
    "config.list": "{key} must be a list",
    "config.text": "{key} must be text",
    "config.object": "{key} must be an object",
    "config.choice": "{key} must be one of: {values}",
    "config.icon": "{key} must be an icon name, for example mdi:microphone",
    "config.color": "{key} must be a Home Assistant color name or a hex color",
    "config.max_duration": "max_duration must be greater than zero",
    "config.min_duration": "min_duration must be zero or more and lower than max_duration",
    "config.delay": "playback_start_delay must be zero or greater",
    "config.tts_engine": "tts_engine must be a text-to-speech entity, for example tts.home_assistant_cloud",
    "picker.card": "Record or type a message and play it on one or more speakers.",
    "picker.badge": "Record a voice message from a badge and play it on your speakers.",
    "label.quick_message": "Message",
    "label.quick_icon": "Icon",
    "editor.speakers": "Speaker selector",
    "label.target_style": "Style",
    "label.show_text": "Show text",
    "target_style.row": "Row",
    "target_style.grid": "Grid",
    "target_style.segmented": "Bar",
    "target_style.menu": "Menu",
    "editor.appearance": "Appearance",
    "editor.recording": "Recording and playback",
    "editor.audio": "Audio format",
    "editor.styles": "Custom styles",
    "editor.tts": "Text to speech",
    "label.tts_engine": "Text-to-speech engine",
    "label.tts_language": "Language",
    "option.engine_default": "Engine default",
    "label.tts_voice": "Voice",
    "label.tts_cache": "Cache generated audio",
    "helper.tts_cache": "Reuses the audio when the same message is sent again, so it plays sooner. Turn it off if your engine should always generate it anew.",
    "label.quick_messages": "Quick messages",
    "helper.layout": "Choose a text-to-speech engine to use the message box and tabs.",
    "helper.tts_engine": "Lets you type messages that are read aloud on the chosen speakers.",
    "helper.tts_language": "Optional. Leave empty to use the language set in your text-to-speech integration.",
    "helper.tts_voice": "Optional. The voice name exactly as your engine lists it.",
    "helper.quick_messages": "Phrases you can send with a single tap. Drag to change their order and use the pencil to add an icon.",
    "label.entities": "Speakers",
    "label.target": "Speaker",
    "label.target_name": "Name",
    "label.target_icon": "Icon",
    "label.target_color": "Color",
    "helper.target_name": "Leave empty to use the speaker's name in Home Assistant.",
    "label.recording_mode": "Button to talk",
    "label.selection_mode": "Speakers at once",
    "label.layout": "Layout",
    "label.microphone_icon": "Record icon",
    "label.speaker_icon": "Playback icon",
    "label.active_color": "Color",
    "label.show_timer": "Show timer and speaker name",
    "label.max_duration": "Maximum length",
    "label.min_duration": "Minimum length",
    "label.auto_play": "Play right away",
    "label.announce": "Announcement mode",
    "label.playback_start_delay": "Playback start delay",
    "label.input_profile": "Recording format",
    "label.output_profile": "Speaker profile",
    "label.transcoding": "Conversion",
    "label.input_mime_candidates": "Preferred recording formats",
    "label.transcode_codec": "Output codec",
    "label.transcode_bitrate": "Output bitrate",
    "label.transcode_sample_rate": "Output sample rate",
    "label.transcode_channels": "Output channels",
    "label.output_passthrough_rules": "Formats sent without conversion",
    "label.button_css": "Button CSS",
    "label.status_css": "Status text CSS",
    "label.timer_css": "Timer CSS",
    "label.text_css": "Text area CSS",
    "helper.entities": "Pick one speaker, or several to choose from on the card. Drag to change their order and use the pencil to set a name, icon, or color.",
    "helper.max_duration": "Recording stops automatically at this length.",
    "helper.min_duration": "Shorter recordings are discarded, so accidental taps aren't sent.",
    "helper.auto_play": "Plays the announcement as soon as it's uploaded.",
    "helper.announce": "On speakers that support it, music is lowered during the announcement and resumes afterwards.",
    "helper.playback_start_delay": "Only for speakers that don't report when they start playing: how long the card waits before showing that they are.",
    "helper.input_profile": "Which recording format the browser tries first. This browser will record {mime}.",
    "helper.input_mime_candidates": "Overrides the recording format order. Leave empty to use the recording format above.",
    "helper.transcode": "Leave empty to use the speaker profile's default.",
    "helper.output_passthrough_rules": "YAML list of formats your speakers play as-is, for example “- mime_type: audio/mpeg”. Leave empty to use the speaker profile.",
    "helper.css": "CSS declarations only, without selectors. Only safe visual properties are applied.",
    "helper.browser_default": "in its default format",
    "option.hold": "Hold",
    "option.toggle": "Tap",
    "option.multiple": "Several",
    "option.single": "One",
    "option.horizontal": "Tile",
    "option.vertical": "Vertical",
    "option.wide": "Wide button",
    "option.composer": "Message box",
    "option.tabs": "Tabs",
    "input.default": "Automatic",
    "input.chrome": "Prefer MP4 (Chrome, Edge)",
    "input.safari": "Prefer MP4 (Safari, iOS)",
    "output.default": "Any speaker",
    "output.default.desc": "Converts every recording to MP3, which almost every speaker can play.",
    "output.homepod": "HomePod and AirPlay",
    "output.homepod.desc": "Sends MP3 as-is and converts everything else to MP3.",
    "output.google_home": "Google and Nest speakers",
    "output.google_home.desc": "Sends MP3 and AAC as-is and converts everything else to MP3.",
    "output.custom": "Custom",
    "output.custom.desc": "Uses only the formats and conversion settings you set below.",
    "transcoding.always": "Always convert",
    "transcoding.always.desc": "Every recording is converted with ffmpeg. The most compatible choice.",
    "transcoding.auto": "Only when needed",
    "transcoding.auto.desc": "Skips conversion when the speaker profile accepts the recorded format, so playback starts sooner.",
    "transcoding.never": "Never convert",
    "transcoding.never.desc": "Nothing is converted. Recordings the speaker profile doesn't accept are rejected.",
    "channels.1": "Mono",
    "channels.2": "Stereo",
  },
  es: {
    "card.hold": "Mantén y habla",
    "card.toggle": "Toca para hablar",
    "card.choose_target": "Elige un altavoz",
    "card.starting": "Preparando…",
    "card.release": "Suelta para enviar",
    "card.tap_send": "Toca para enviar",
    "card.finishing": "Terminando…",
    "card.sending": "Enviando…",
    "card.starting_playback": "Iniciando reproducción…",
    "card.playing": "Reproduciendo en {target}",
    "card.sent": "Enviado",
    "card.speakers": "{count} altavoces",
    "card.all": "Todos",
    "card.cancel": "Cancelar",
    "card.cancelled": "Cancelado",
    "card.none": "Ninguno",
    "card.announce": "Anunciar",
    "card.playing_short": "Reproduciendo",
    "card.aria": "Grabar un anuncio de voz",
    "card.targets_aria": "Altavoces",
    "card.idle_message": "Envía un mensaje",
    "card.placeholder": "Escribe un mensaje",
    "card.placeholder_hold": "Escribe o mantén el micrófono",
    "card.placeholder_toggle": "Escribe o toca el micrófono",
    "card.speaking": "Hablando en {target}",
    "card.send": "Enviar",
    "card.write": "Escribir un mensaje",
    "card.tab_voice": "Voz",
    "card.tab_text": "Texto",
    "card.quick_aria": "Mensajes rápidos",
    "error.unsupported": "Este navegador no puede grabar audio",
    "error.insecure": "El micrófono requiere HTTPS",
    "error.mic_denied": "Se denegó el acceso al micrófono",
    "error.no_mic": "No se encontró un micrófono",
    "error.start": "No se pudo iniciar la grabación",
    "error.stop": "No se pudo detener la grabación",
    "error.too_short": "Grabación demasiado corta",
    "error.empty": "La grabación está vacía",
    "error.send": "No se pudo enviar el anuncio",
    "error.no_api": "Home Assistant no está conectado",
    "error.timeout": "El servidor tardó demasiado en responder",
    "error.play": "No se pudo reproducir en los altavoces",
    "error.rejected": "El servidor rechazó la grabación",
    "error.forbidden": "No tienes permiso para usar estos altavoces",
    "error.too_large": "La grabación es demasiado larga",
    "error.format": "El formato de audio de este navegador no es compatible",
    "error.rate_limit": "Demasiados mensajes. Inténtalo en un minuto",
    "error.unavailable": "La conversión de audio no está disponible en el servidor",
    "config.invalid": "Configuración de tarjeta no válida",
    "config.entities": "Agrega al menos un reproductor multimedia en entities",
    "config.max_targets": "Puedes agregar hasta {count} altavoces",
    "config.list": "{key} debe ser una lista",
    "config.text": "{key} debe ser texto",
    "config.object": "{key} debe ser un objeto",
    "config.choice": "{key} debe ser uno de: {values}",
    "config.icon": "{key} debe ser un nombre de icono, por ejemplo mdi:microphone",
    "config.color": "{key} debe ser un nombre de color de Home Assistant o un color hexadecimal",
    "config.max_duration": "max_duration debe ser mayor que cero",
    "config.min_duration": "min_duration debe ser cero o más y menor que max_duration",
    "config.delay": "playback_start_delay debe ser cero o más",
    "config.tts_engine": "tts_engine debe ser una entidad de texto a voz, por ejemplo tts.home_assistant_cloud",
    "picker.card": "Graba o escribe un mensaje y reprodúcelo en uno o más altavoces.",
    "picker.badge": "Graba un mensaje de voz desde un badge y reprodúcelo en tus altavoces.",
    "label.quick_message": "Mensaje",
    "label.quick_icon": "Icono",
    "editor.speakers": "Selector de altavoces",
    "label.target_style": "Estilo",
    "label.show_text": "Mostrar texto",
    "target_style.row": "Fila",
    "target_style.grid": "Cuadrícula",
    "target_style.segmented": "Barra",
    "target_style.menu": "Menú",
    "editor.appearance": "Apariencia",
    "editor.recording": "Grabación y reproducción",
    "editor.audio": "Formato de audio",
    "editor.styles": "Estilos personalizados",
    "editor.tts": "Texto a voz",
    "label.tts_engine": "Motor de texto a voz",
    "label.tts_language": "Idioma",
    "option.engine_default": "Predeterminado del motor",
    "label.tts_voice": "Voz",
    "label.tts_cache": "Guardar en caché el audio generado",
    "helper.tts_cache": "Reutiliza el audio cuando se envía el mismo mensaje otra vez, así suena antes. Desactívalo si tu motor debe generarlo de nuevo cada vez.",
    "label.quick_messages": "Mensajes rápidos",
    "helper.layout": "Elige un motor de texto a voz para usar Mensaje y Pestañas.",
    "helper.tts_engine": "Permite escribir mensajes que se leen en voz alta en los altavoces elegidos.",
    "helper.tts_language": "Opcional. Déjalo vacío para usar el idioma configurado en tu integración de texto a voz.",
    "helper.tts_voice": "Opcional. El nombre de la voz tal como lo muestra tu motor.",
    "helper.quick_messages": "Frases que puedes enviar con un solo toque. Arrástralas para cambiar el orden y usa el lápiz para agregarles un icono.",
    "label.entities": "Altavoces",
    "label.target": "Altavoz",
    "label.target_name": "Nombre",
    "label.target_icon": "Icono",
    "label.target_color": "Color",
    "helper.target_name": "Déjalo vacío para usar el nombre del altavoz en Home Assistant.",
    "label.recording_mode": "Botón para hablar",
    "label.selection_mode": "Altavoces a la vez",
    "label.layout": "Diseño",
    "label.microphone_icon": "Icono de grabación",
    "label.speaker_icon": "Icono de reproducción",
    "label.active_color": "Color",
    "label.show_timer": "Mostrar temporizador y altavoz",
    "label.max_duration": "Duración máxima",
    "label.min_duration": "Duración mínima",
    "label.auto_play": "Reproducir de inmediato",
    "label.announce": "Modo anuncio",
    "label.playback_start_delay": "Retardo de inicio de reproducción",
    "label.input_profile": "Formato de grabación",
    "label.output_profile": "Perfil de altavoz",
    "label.transcoding": "Conversión",
    "label.input_mime_candidates": "Formatos de grabación preferidos",
    "label.transcode_codec": "Códec de salida",
    "label.transcode_bitrate": "Bitrate de salida",
    "label.transcode_sample_rate": "Muestreo de salida",
    "label.transcode_channels": "Canales de salida",
    "label.output_passthrough_rules": "Formatos enviados sin convertir",
    "label.button_css": "CSS del botón",
    "label.status_css": "CSS del texto de estado",
    "label.timer_css": "CSS del temporizador",
    "label.text_css": "CSS de la zona de texto",
    "helper.entities": "Elige un altavoz, o varios para escoger desde la tarjeta. Arrástralos para cambiar el orden y usa el lápiz para ponerles nombre, icono o color.",
    "helper.max_duration": "La grabación se detiene sola al llegar a esta duración.",
    "helper.min_duration": "Las grabaciones más cortas se descartan, así no se envían toques accidentales.",
    "helper.auto_play": "Reproduce el anuncio apenas termina de subirse.",
    "helper.announce": "En los altavoces compatibles, la música baja durante el anuncio y luego continúa.",
    "helper.playback_start_delay": "Solo para altavoces que no informan cuándo empiezan a reproducir: cuánto espera la tarjeta antes de indicarlo.",
    "helper.input_profile": "Qué formato de grabación intenta primero el navegador. Este navegador grabará {mime}.",
    "helper.input_mime_candidates": "Reemplaza el orden de formatos de grabación. Déjalo vacío para usar el formato de grabación de arriba.",
    "helper.transcode": "Déjalo vacío para usar el valor del perfil de altavoz.",
    "helper.output_passthrough_rules": "Lista YAML de formatos que tus altavoces reproducen tal cual, por ejemplo “- mime_type: audio/mpeg”. Déjalo vacío para usar el perfil de altavoz.",
    "helper.css": "Solo declaraciones CSS, sin selectores. Únicamente se aplican propiedades visuales seguras.",
    "helper.browser_default": "en su formato por defecto",
    "option.hold": "Mantener",
    "option.toggle": "Tocar",
    "option.multiple": "Varios",
    "option.single": "Uno",
    "option.horizontal": "Tile",
    "option.vertical": "Vertical",
    "option.wide": "Botón ancho",
    "option.composer": "Mensaje",
    "option.tabs": "Pestañas",
    "input.default": "Automático",
    "input.chrome": "Preferir MP4 (Chrome, Edge)",
    "input.safari": "Preferir MP4 (Safari, iOS)",
    "output.default": "Cualquier altavoz",
    "output.default.desc": "Convierte cada grabación a MP3, que casi cualquier altavoz puede reproducir.",
    "output.homepod": "HomePod y AirPlay",
    "output.homepod.desc": "Envía MP3 tal cual y convierte todo lo demás a MP3.",
    "output.google_home": "Altavoces Google y Nest",
    "output.google_home.desc": "Envía MP3 y AAC tal cual y convierte todo lo demás a MP3.",
    "output.custom": "Personalizado",
    "output.custom.desc": "Usa solo los formatos y ajustes de conversión que definas abajo.",
    "transcoding.always": "Convertir siempre",
    "transcoding.always.desc": "Cada grabación se convierte con ffmpeg. La opción más compatible.",
    "transcoding.auto": "Solo si hace falta",
    "transcoding.auto.desc": "Evita la conversión cuando el perfil de altavoz acepta el formato grabado, así la reproducción empieza antes.",
    "transcoding.never": "Nunca convertir",
    "transcoding.never.desc": "No se convierte nada. Las grabaciones que el perfil de altavoz no acepta se rechazan.",
    "channels.1": "Mono",
    "channels.2": "Estéreo",
  },
};

function getLanguage(hass) {
  // Before hass arrives, the page and browser language avoid flashing English text.
  const language = hass?.locale?.language || hass?.language || document.documentElement.lang || navigator.language;
  return String(language || "en").split("-")[0].toLowerCase();
}

function localize(hass, key, vars = {}) {
  const language = getLanguage(hass);
  const template = STRINGS[language]?.[key] ?? STRINGS.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_match, name) => String(vars[name] ?? ""));
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function getTargetItems(config) {
  // `entities` items are an entity id or { entity, name, icon, color }; `entity_id` is the legacy form.
  const raw = config?.entities !== undefined ? config.entities : config?.entity_id;
  const items = [];
  for (const item of Array.isArray(raw) ? raw : [raw]) {
    const entity = String((isPlainObject(item) ? item.entity : item) ?? "").trim();
    if (entity && !items.some((existing) => existing.entity === entity)) {
      items.push(isPlainObject(item) ? { ...item, entity } : { entity });
    }
  }
  return items;
}

function getQuickMessageItems(config) {
  const raw = Array.isArray(config?.quick_messages) ? config.quick_messages : [];
  return raw
    .map((item) =>
      isPlainObject(item)
        ? { ...item, message: String(item.message ?? "").trim() }
        : { message: String(item ?? "").trim() }
    )
    .filter((item) => item.message);
}

function getTargets(config) {
  return getTargetItems(config).map((item) => item.entity);
}

function normalizeIconName(value) {
  const icon = String(value || "").trim();
  return /^[a-z0-9_-]+:[a-z0-9_.-]+$/i.test(icon) ? icon : "";
}

function isValidColor(value) {
  return /^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z][a-z-]*)$/i.test(String(value || "").trim());
}

function computeCssColor(value) {
  const color = String(value || "").trim();
  if (!isValidColor(color)) {
    return "var(--red-color)";
  }
  return color.startsWith("#") ? color : `var(--${color.toLowerCase()}-color)`;
}

function sanitizeInlineCss(cssText, allowedProperties) {
  const rawCss = String(cssText || "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .slice(0, MAX_CUSTOM_CSS_LENGTH);
  const declarations = [];
  for (const chunk of rawCss.split(";")) {
    const separatorIndex = chunk.indexOf(":");
    if (separatorIndex <= 0) {
      continue;
    }
    const property = chunk.slice(0, separatorIndex).trim().toLowerCase();
    const value = chunk.slice(separatorIndex + 1).trim();
    const allowed =
      allowedProperties.has(property) || property.startsWith("--voice-announcement-");
    if (
      !value ||
      !allowed ||
      BLOCKED_INLINE_CSS_PATTERN.test(property) ||
      BLOCKED_INLINE_CSS_PATTERN.test(value)
    ) {
      continue;
    }
    const style = document.createElement("div").style;
    style.setProperty(property, value);
    const normalizedValue = style.getPropertyValue(property).trim();
    if (normalizedValue && !BLOCKED_INLINE_CSS_PATTERN.test(normalizedValue)) {
      declarations.push(`${property}: ${normalizedValue}`);
    }
  }
  return declarations.join("; ");
}

function getTargetStyle(config, layout) {
  return TARGET_STYLES.includes(config?.target_style)
    ? config.target_style
    : LAYOUT_TARGET_STYLES[layout] || "row";
}

function getInputMimeCandidates(config) {
  if (Array.isArray(config?.input_mime_candidates) && config.input_mime_candidates.length) {
    return config.input_mime_candidates.map((item) => String(item).trim()).filter(Boolean);
  }
  return [...(INPUT_PROFILES[config?.input_profile] || INPUT_PROFILES.default)];
}

function pickSupportedMimeType(candidates) {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) {
    return "";
  }
  return (
    candidates.find((mimeType) => {
      try {
        return MediaRecorder.isTypeSupported(mimeType);
      } catch (_err) {
        return false;
      }
    }) || ""
  );
}

function hasUserMediaSupport() {
  return Boolean(
    navigator.mediaDevices?.getUserMedia ||
      navigator.getUserMedia ||
      navigator.webkitGetUserMedia ||
      navigator.mozGetUserMedia
  );
}

function getDefaultEntityId(hass) {
  return Object.keys(hass?.states || {}).find((entityId) => entityId.startsWith("media_player.")) || "";
}

function readStorage(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key) || "null");
  } catch (_err) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {
    // Storage can be unavailable in private windows or embedded webviews.
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Safari on a Mac takes over a second to start its voice processing, and it can only be turned off
// as a whole, through echo cancellation. The integration levels those recordings instead.
function recordsRawAudio() {
  const supported = navigator.mediaDevices?.getSupportedConstraints?.() || {};
  return Boolean(supported.echoCancellation) && !supported.autoGainControl && !navigator.maxTouchPoints;
}

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function yieldToUi() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => resolve());
    }
    // Busy or hidden pages can take long to draw, and the message shouldn't wait for that.
    window.setTimeout(resolve, UI_YIELD_MAX_MS);
  });
}

async function withTimeout(promise, timeoutMs, label, onTimeout) {
  let timeout;
  const guardedPromise = Promise.resolve(promise);
  const timeoutPromise = new Promise((_resolve, reject) => {
    timeout = window.setTimeout(() => {
      onTimeout?.();
      reject(Object.assign(new Error(`${label} timed out after ${timeoutMs}ms`), { name: "TimeoutError" }));
    }, timeoutMs);
  });
  try {
    return await Promise.race([guardedPromise, timeoutPromise]);
  } finally {
    window.clearTimeout(timeout);
    guardedPromise.catch(() => undefined);
  }
}

const BUTTON_STYLES = `
  .record-button {
    align-items: center;
    appearance: none;
    aspect-ratio: 1;
    background-color: var(
      --voice-announcement-button-color,
      color-mix(in srgb, var(--voice-announcement-active-color) 20%, transparent)
    );
    background-image: var(--voice-announcement-button-image, none);
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
    border: var(--voice-announcement-button-border, 0);
    border-radius: var(--voice-announcement-button-border-radius, 50%);
    box-shadow: var(--voice-announcement-button-shadow, none);
    color: var(--voice-announcement-button-icon-color, var(--voice-announcement-active-color));
    cursor: pointer;
    display: inline-grid;
    isolation: isolate;
    outline: none;
    overflow: hidden;
    padding: 0;
    place-items: center;
    position: relative;
    touch-action: none;
    transition:
      background-color 140ms ease,
      box-shadow 140ms ease,
      color 140ms ease,
      opacity 140ms ease,
      transform 140ms ease;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
  }

  .record-button:focus-visible {
    box-shadow: var(
      --voice-announcement-button-focus-shadow,
      0 0 0 2px var(--voice-announcement-active-color)
    );
  }

  .record-button.recording {
    background-color: var(
      --voice-announcement-button-color-recording,
      var(--voice-announcement-active-color)
    );
    color: var(--voice-announcement-button-icon-color-active, #fff);
  }

  .record-button.uploading,
  .record-button.playing {
    background-color: var(
      --voice-announcement-button-color-playing,
      color-mix(in srgb, var(--primary-color) 20%, transparent)
    );
    color: var(--voice-announcement-button-icon-color-playing, var(--primary-color));
  }

  .record-button.recording {
    animation: var(
      --voice-announcement-button-recording-animation,
      voice-announcement-pulse 1.15s ease-in-out infinite
    );
    transform: scale(0.96);
  }

  /* Paused, with the microphone level (0 to 1) choosing the point of each animation to show.
     Both draw shadows, which are added together: the glow and, behind it, the halo. */
  .record-button.recording.metered {
    animation: var(
      --voice-announcement-button-recording-animation,
      voice-announcement-level 1s linear calc(var(--voice-announcement-level, 0) * -1s) both paused,
      voice-announcement-halo 1s linear calc(var(--voice-announcement-halo-level, 0) * -1s) both paused
    );
    animation-composition: replace, add;
  }

  .record-button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .record-button.uploading,
  .record-button.playing {
    cursor: progress;
    opacity: 1;
  }

  .center-pulse {
    background: var(
      --voice-announcement-center-pulse-background,
      radial-gradient(
        closest-side,
        var(--voice-announcement-center-pulse-color, rgba(255, 255, 255, 0.34)) 40%,
        transparent
      )
    );
    border-radius: inherit;
    display: none;
    inset: var(--voice-announcement-center-pulse-inset, 0);
    pointer-events: none;
    position: absolute;
    transform: scale(var(--voice-announcement-center-pulse-scale-min, 0.24));
    z-index: 0;
  }

  .record-button.recording .center-pulse {
    animation: voice-announcement-center-pulse
      var(--voice-announcement-center-pulse-duration, 1400ms) ease-in-out infinite;
    display: var(--voice-announcement-center-pulse-display-recording, block);
  }

  .record-button.recording.metered .center-pulse {
    animation: voice-announcement-center-level 1s linear
      calc(var(--voice-announcement-level, 0) * -1s) both paused;
  }

  .record-button ha-icon {
    pointer-events: none;
    position: relative;
    z-index: 1;
  }

  @keyframes voice-announcement-pulse {
    0% {
      box-shadow: 0 0 0 0
        color-mix(in srgb, var(--voice-announcement-active-color) 46%, transparent);
    }
    70% {
      box-shadow: 0 0 0 var(--voice-announcement-pulse-size, 14px)
        color-mix(in srgb, var(--voice-announcement-active-color) 0%, transparent);
    }
    100% {
      box-shadow: 0 0 0 0
        color-mix(in srgb, var(--voice-announcement-active-color) 0%, transparent);
    }
  }

  @keyframes voice-announcement-level {
    from {
      box-shadow: 0 0 0 0
        color-mix(in srgb, var(--voice-announcement-active-color) 70%, transparent);
    }
    to {
      box-shadow: 0 0 var(--voice-announcement-pulse-size, 14px)
        calc(var(--voice-announcement-pulse-size, 14px) / 2)
        color-mix(in srgb, var(--voice-announcement-active-color) 70%, transparent);
    }
  }

  /* Loses its color faster than its size, so it dissolves instead of shrinking back. */
  @keyframes voice-announcement-halo {
    from {
      box-shadow:
        0 0 0 0 color-mix(in srgb, var(--voice-announcement-active-color) 0%, transparent),
        0 0 0 0 color-mix(in srgb, var(--voice-announcement-active-color) 0%, transparent);
    }
    40% {
      box-shadow:
        0 0 0 calc(var(--voice-announcement-halo-size, 20px) * 0.33)
          color-mix(in srgb, var(--voice-announcement-active-color) 17%, transparent),
        0 0 0 calc(var(--voice-announcement-halo-size, 20px) * 0.6)
          color-mix(in srgb, var(--voice-announcement-active-color) 14%, transparent);
    }
    to {
      box-shadow:
        0 0 0 calc(var(--voice-announcement-halo-size, 20px) * 0.55)
          color-mix(in srgb, var(--voice-announcement-active-color) 26%, transparent),
        0 0 0 var(--voice-announcement-halo-size, 20px)
          color-mix(in srgb, var(--voice-announcement-active-color) 22%, transparent);
    }
  }

  @keyframes voice-announcement-center-level {
    from {
      opacity: 0;
      transform: scale(var(--voice-announcement-center-pulse-scale-min, 0.24));
    }
    to {
      opacity: var(--voice-announcement-center-pulse-opacity, 0.6);
      transform: scale(var(--voice-announcement-center-pulse-scale-max, 1.18));
    }
  }

  @keyframes voice-announcement-center-pulse {
    0% {
      opacity: 0;
      transform: scale(var(--voice-announcement-center-pulse-scale-min, 0.24));
    }
    42% {
      opacity: var(--voice-announcement-center-pulse-opacity, 0.36);
    }
    100% {
      opacity: 0;
      transform: scale(var(--voice-announcement-center-pulse-scale-max, 1.18));
    }
  }
`;

const FILL = "color-mix(in srgb, var(--disabled-color, #bdbdbd) 20%, transparent)";

const CARD_CSS = `
  :host {
    display: block;
    height: 100%;
    --voice-announcement-active-color: var(--voice-announcement-configured-color);
  }

  :host([auto-height]),
  :host([auto-height]) ha-card,
  :host([auto-height]) .container {
    height: auto;
  }

  ha-card {
    box-sizing: border-box;
    height: 100%;
    overflow: hidden;
  }

  /* Lets the halo reach a little past the edge of the card, about the gap between cards. */
  :host([state="recording"]) ha-card {
    overflow: visible;
  }

  /* Drawn over the halo, not under it. */
  :is(.text-zone, .cancel-button, .targets-section) {
    position: relative;
  }

  .container {
    --section-gap: var(--voice-announcement-section-gap, 12px);
    --card-padding: var(--voice-announcement-card-padding, 10px);
    align-items: center;
    box-sizing: border-box;
    column-gap: var(--voice-announcement-card-gap, 10px);
    display: grid;
    height: 100%;
    padding: var(--card-padding);
    position: relative;
  }

  :host([auto-height]) .container {
    --card-padding: var(--voice-announcement-card-padding, 12px);
  }

  :host([auto-height]) .layout-vertical {
    --card-padding: var(--voice-announcement-card-padding, 16px);
    --section-gap: var(--voice-announcement-section-gap, 24px);
  }

  .layout-wide {
    --section-gap: var(--voice-announcement-section-gap, 16px);
  }

  /* These have a column that is often empty, which would leave its gap behind. */
  :is(.layout-horizontal, .layout-tabs, .layout-wide) {
    column-gap: 0;
  }

  :is(.layout-tabs, .layout-wide) .cancel-button {
    margin-inline-end: 12px;
  }

  .container > * {
    min-width: 0;
  }

  .live {
    clip-path: inset(50%);
    height: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }

  .tabs,
  .compose-toggle,
  .cancel-button,
  .targets-section,
  .targets-header,
  .targets-menu,
  .message-box,
  .quick,
  .composer {
    display: none;
  }

  .layout-horizontal {
    grid-template-areas:
      "button text action"
      "targets targets targets"
      "message message message";
    grid-template-columns: auto minmax(0, 1fr) auto;
    min-height: var(--voice-announcement-tile-min-height, 56px);
  }

  .layout-horizontal .text-zone {
    margin-inline-start: var(--voice-announcement-card-gap, 10px);
  }

  .layout-vertical {
    grid-template-areas: "button" "text" "targets" "message";
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    text-align: center;
  }

  .layout-composer {
    grid-template-areas: "text action" "targets targets" "message message";
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .layout-tabs {
    grid-template-areas: "tabs tabs" "targets targets" "action button" "text text" "message message";
    grid-template-columns: auto minmax(0, 1fr);
  }

  .layout-wide {
    grid-template-areas: "targets targets" "action button" "message message";
    grid-template-columns: auto minmax(0, 1fr);
  }

  .targets-section,
  .message-box,
  .layout-tabs :is(.button-frame, .cancel-button, .text-zone) {
    margin-top: var(--section-gap);
  }

  :host([has-targets]) .layout-wide :is(.button-frame, .cancel-button) {
    margin-top: var(--section-gap);
  }

  .layout-wide .targets-section {
    margin-top: 0;
  }

  /* Record button */

  .button-frame {
    display: grid;
    grid-area: button;
    min-height: 0;
    place-items: center;
  }

  .record-button {
    width: var(--voice-announcement-button-size-horizontal, 36px);
  }

  .record-button ha-icon {
    --mdc-icon-size: var(--voice-announcement-button-icon-size-horizontal, 24px);
  }

  :host([auto-height]) .layout-horizontal .record-button {
    width: var(--voice-announcement-button-size-horizontal, 44px);
  }

  .layout-vertical .button-frame {
    container-type: size;
    height: 100%;
    min-height: var(--voice-announcement-button-size, 72px);
    width: 100%;
  }

  .layout-vertical .record-button {
    aspect-ratio: 4 / 3;
    border-radius: var(--voice-announcement-button-border-radius, 28% / 37.5%);
    height: min(var(--voice-announcement-button-size, 90cqh), 75cqw, 100cqh);
    width: auto;
  }

  .layout-vertical .record-button ha-icon {
    --mdc-icon-size: var(--voice-announcement-button-icon-size, 40cqmin);
  }

  :host([auto-height]) .layout-vertical .button-frame {
    container-type: normal;
    height: auto;
  }

  :host([auto-height]) .layout-vertical .record-button {
    height: var(--voice-announcement-button-size, 96px);
  }

  :host([auto-height]) .layout-vertical .record-button ha-icon {
    --mdc-icon-size: var(--voice-announcement-button-icon-size, 40px);
  }

  /* The mic sits inside the message box, in the place the send button takes while typing. */
  .layout-composer .button-frame {
    align-self: start;
    grid-area: message;
    justify-self: end;
    margin: calc(var(--section-gap) + 6px) 6px 0 0;
    z-index: 1;
  }

  .layout-composer .record-button {
    width: var(--voice-announcement-button-size-composer, 44px);
  }

  :is(.layout-tabs, .layout-wide) .button-frame {
    place-items: stretch;
  }

  :is(.layout-tabs, .layout-wide) .record-button {
    aspect-ratio: auto;
    border-radius: var(--voice-announcement-button-border-radius, var(--ha-border-radius-lg, 12px));
    display: flex;
    font: inherit;
    gap: 14px;
    justify-content: center;
    min-height: var(--voice-announcement-button-size-wide, 72px);
    padding: 8px 16px;
    text-align: start;
    width: 100%;
  }

  .layout-wide .record-button {
    min-height: var(--voice-announcement-button-size-wide, 88px);
  }

  :is(.layout-tabs, .layout-wide) .record-button ha-icon {
    --mdc-icon-size: var(--voice-announcement-button-icon-size, 32px);
    flex: none;
  }

  ${BUTTON_STYLES}

  .icon-button {
    align-items: center;
    background: transparent;
    border: 0;
    border-radius: 50%;
    color: var(--secondary-text-color);
    cursor: pointer;
    grid-area: action;
    height: 44px;
    justify-content: center;
    padding: 0;
    width: 44px;
    --mdc-icon-size: 24px;
  }

  .icon-button:hover,
  .compose-toggle[aria-expanded="true"] {
    background: ${FILL};
  }

  :host([has-tts]:not([state="recording"])) .layout-horizontal .compose-toggle {
    display: inline-flex;
  }

  .cancel-button {
    background: ${FILL};
    color: var(--primary-text-color);
  }

  .cancel-button:hover {
    background: color-mix(in srgb, var(--disabled-color, #bdbdbd) 40%, transparent);
  }

  :host([state="recording"]) .cancel-button {
    display: inline-flex;
  }

  /* Beside the mic without moving it, so it stays under the finger that is holding it. */
  .layout-vertical .cancel-button {
    grid-area: button;
    justify-self: center;
    transform: translateX(calc(-22px - 24px - var(--voice-announcement-button-size, 96px) * 2 / 3));
  }

  :host(:not([auto-height])) :is(.layout-horizontal, .layout-vertical) .cancel-button {
    height: 36px;
    width: 36px;
    --mdc-icon-size: 20px;
  }

  :host(:not([auto-height])) .layout-vertical .cancel-button {
    justify-self: start;
    transform: none;
    z-index: 1;
  }

  .icon-button:focus-visible,
  .target:focus-visible,
  .targets-menu:focus-visible,
  .select-all:focus-visible,
  .quick-message:focus-visible,
  .tab:focus-visible,
  .send-button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 1px;
  }

  /* Status */

  .text-zone {
    display: var(--voice-announcement-text-display, grid);
    gap: var(--voice-announcement-text-gap, 0);
    grid-area: text;
    min-width: 0;
  }

  .layout-horizontal .text-zone {
    container-type: inline-size;
  }

  /* No room for the text beside the cancel button: the time says enough. */
  @container (max-width: 110px) {
    :host([state="recording"]) .layout-horizontal .timer-limit {
      display: none;
    }

    :host([state="recording"]:not([hide-timer])) .layout-horizontal .status {
      display: none;
    }

    :host([state="recording"]:not([hide-timer])) .layout-horizontal .timer {
      color: var(--voice-announcement-timer-color, var(--primary-text-color));
      font-size: var(--voice-announcement-timer-font-size, var(--ha-font-size-m, 14px));
      font-weight: var(--ha-font-weight-medium, 500);
      line-height: 20px;
    }
  }

  .layout-vertical .text-zone {
    margin-top: 6px;
  }

  :host([auto-height]) .layout-vertical .text-zone {
    margin-top: 12px;
  }

  .status {
    color: var(--voice-announcement-label-color, var(--primary-text-color));
    font-size: var(--voice-announcement-label-font-size, var(--ha-font-size-m, 14px));
    font-weight: var(--voice-announcement-label-font-weight, var(--ha-font-weight-medium, 500));
    letter-spacing: 0.1px;
    line-height: var(--ha-line-height-condensed, 20px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .timer {
    color: var(--voice-announcement-timer-color, var(--secondary-text-color));
    display: var(--voice-announcement-timer-display, block);
    font-size: var(--voice-announcement-timer-font-size, var(--ha-font-size-s, 12px));
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.4px;
    line-height: var(--ha-line-height-condensed, 16px);
    min-height: 16px;
    overflow: hidden;
    text-overflow: ellipsis;
    visibility: var(--voice-announcement-timer-visibility, visible);
    white-space: nowrap;
  }

  :host([auto-height]) :is(.layout-vertical, .layout-wide) .status {
    font-size: var(--voice-announcement-label-font-size, var(--ha-font-size-l, 16px));
    line-height: 24px;
  }

  :host([auto-height]) :is(.layout-vertical, .layout-wide) .timer {
    font-size: var(--voice-announcement-timer-font-size, var(--ha-font-size-m, 14px));
    letter-spacing: 0.1px;
    line-height: 20px;
  }

  .record-button.recording .status {
    color: var(--voice-announcement-label-color, inherit);
  }

  .record-button.recording .timer {
    color: var(--voice-announcement-timer-color, inherit);
  }

  :host([hide-timer]) .timer {
    display: none;
  }

  /* The menu already says where the message goes. */
  :host([target-style="menu"][has-targets]:is([state="idle"], [state="done"], [state="error"])) .timer {
    visibility: var(--voice-announcement-timer-visibility, hidden);
  }

  :host([target-style="menu"][has-targets]:is([state="idle"], [state="done"], [state="error"]))
    :is(.layout-horizontal, .layout-tabs, .layout-wide)
    .timer {
    display: none;
  }

  :host([auto-height]) .layout-vertical .style-menu {
    margin-top: calc(var(--section-gap) / 2);
  }

  /* Speakers */

  .targets-section {
    grid-area: targets;
  }

  :host([has-targets]) .targets-section {
    display: block;
  }

  .section-label {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    line-height: 32px;
    text-align: start;
  }

  /* Only there for its "All" button: the speakers need no title. */
  .style-grid .targets-header:has(.select-all:not([hidden])) {
    align-items: center;
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
  }

  .select-all {
    background: transparent;
    border: 0;
    border-radius: 16px;
    color: var(--primary-color);
    cursor: pointer;
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    height: 32px;
    margin-inline-end: -12px;
    padding: 0 12px;
  }

  .select-all[hidden] {
    display: none;
  }

  .target,
  .targets-menu {
    align-items: center;
    background: ${FILL};
    border: 0;
    box-sizing: border-box;
    color: var(--primary-text-color);
    cursor: pointer;
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    text-align: start;
    transition: background-color 180ms ease-in-out, color 180ms ease-in-out;
  }

  .target {
    display: inline-flex;
    gap: 8px;
    max-width: 100%;
    min-width: 0;
    position: relative;
  }

  .target span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .target ha-icon {
    flex: none;
    --mdc-icon-size: 20px;
  }

  .target .check {
    color: var(--voice-announcement-target-color, var(--primary-color));
    display: none;
    --mdc-icon-size: 18px;
  }

  .target .target-icon {
    color: var(--secondary-text-color);
    transition: color 180ms ease-in-out;
  }

  .target:hover,
  .targets-menu:hover {
    background: color-mix(in srgb, var(--disabled-color, #bdbdbd) 35%, transparent);
  }

  .target[aria-pressed="true"] {
    background: color-mix(
      in srgb,
      var(--voice-announcement-target-color, var(--primary-color)) 20%,
      transparent
    );
  }

  .target[aria-pressed="true"] .target-icon {
    color: var(--voice-announcement-target-color, var(--primary-color));
  }

  .style-row .targets {
    display: flex;
    flex-wrap: var(--voice-announcement-targets-wrap, nowrap);
    gap: 8px;
    justify-content: var(--voice-announcement-targets-justify, flex-start);
    /* Reaches the edges of the card, so the chips slide under them, with room for the focus ring. */
    margin: -3px calc(-1 * var(--card-padding));
    overflow-x: auto;
    overscroll-behavior-x: contain;
    padding: 3px var(--card-padding);
    position: relative;
    scrollbar-width: none;
  }

  .layout-vertical .style-row .targets {
    justify-content: var(--voice-announcement-targets-justify, safe center);
  }

  .style-row .target {
    border-radius: var(--voice-announcement-chip-border-radius, var(--ha-border-radius-lg, 12px));
    flex: none;
    height: 44px;
    padding: 0 12px;
    white-space: nowrap;
  }

  .style-row .target[aria-pressed="true"] .check {
    display: inline-flex;
    margin-inline-end: -4px;
  }

  /* Rows that slide fade out on the sides where there is more. */
  .fades-start,
  .fades-end {
    --fade-start: 0px;
    --fade-end: 0px;
    mask-image: linear-gradient(
      to right,
      transparent,
      #000 var(--fade-start),
      #000 calc(100% - var(--fade-end)),
      transparent
    );
  }

  .fades-start {
    --fade-start: 32px;
  }

  .fades-end {
    --fade-end: 32px;
  }

  .style-grid .targets {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(var(--columns, 2), minmax(0, 1fr));
  }

  .style-grid .target {
    border-radius: var(--voice-announcement-chip-border-radius, var(--ha-border-radius-lg, 12px));
    gap: 12px;
    line-height: 17px;
    min-height: 56px;
    padding: 6px 14px;
  }

  .style-grid .target span {
    -webkit-box-orient: vertical;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    overflow-wrap: anywhere;
  }

  .style-grid .target .target-icon {
    --mdc-icon-size: 24px;
  }

  .style-grid .target[aria-pressed="true"] .check {
    background: var(--voice-announcement-target-color, var(--primary-color));
    border-radius: 50%;
    /* The ring takes the color of the chip, so the mark doesn't merge with the icon. */
    box-shadow: 0 0 0 2px
      color-mix(
        in srgb,
        var(--voice-announcement-target-color, var(--primary-color)) 20%,
        var(--ha-card-background, var(--card-background-color, #fff))
      );
    color: var(--text-primary-color, #fff);
    display: grid;
    height: 16px;
    inset-inline-start: 30px;
    place-items: center;
    position: absolute;
    top: calc(50% - 20px);
    width: 16px;
    --mdc-icon-size: 12px;
  }

  .style-segmented .targets {
    background: ${FILL};
    border-radius: var(--voice-announcement-chip-border-radius, var(--ha-border-radius-lg, 12px));
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 4px;
  }

  .style-segmented .target {
    background: transparent;
    /* A last row with fewer speakers stretches, so the bar has no holes. */
    flex: 1 1 calc((100% - (var(--columns, 4) - 1) * 4px) / var(--columns, 4) - 0.5px);
    border-radius: calc(var(--voice-announcement-chip-border-radius, var(--ha-border-radius-lg, 12px)) - 4px);
    flex-direction: column;
    font-size: var(--ha-font-size-s, 12px);
    gap: 4px;
    justify-content: center;
    line-height: 15px;
    min-height: 72px;
    padding: 6px 4px;
    text-align: center;
  }

  .style-segmented .target:hover {
    background: ${FILL};
  }

  .style-segmented .target span {
    -webkit-box-orient: vertical;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    overflow-wrap: anywhere;
  }

  .style-segmented .target .target-icon {
    color: inherit;
    --mdc-icon-size: 24px;
  }

  .style-segmented .target[aria-pressed="true"] {
    background: var(--voice-announcement-target-color, var(--primary-color));
    color: var(--text-primary-color, #fff);
  }

  .style-segmented .target[aria-pressed="true"] .target-icon {
    color: inherit;
  }

  .style-menu .targets-menu {
    border-radius: var(--voice-announcement-chip-border-radius, var(--ha-border-radius-lg, 12px));
    display: flex;
    gap: 12px;
    min-height: 56px;
    padding: 6px 14px;
    width: 100%;
    --mdc-icon-size: 24px;
  }

  .targets-menu .menu-icon {
    color: var(--primary-color);
  }

  .targets-menu .menu-text {
    display: grid;
    flex: 1;
    line-height: 20px;
    min-width: 0;
  }

  .targets-menu .menu-text > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .targets-menu .menu-label {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-s, 12px);
    font-weight: var(--ha-font-weight-normal, 400);
    line-height: 16px;
  }

  .targets-menu .menu-arrow {
    transition: transform 180ms ease-in-out;
  }

  .targets-menu[aria-expanded="true"] .menu-arrow {
    transform: rotate(180deg);
  }

  .style-menu .targets {
    display: none;
    grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
    margin-top: 8px;
  }

  .style-menu .targets-menu[aria-expanded="true"] ~ .targets {
    display: grid;
  }

  .style-menu .target {
    background: transparent;
    border-radius: var(--ha-border-radius-md, 8px);
    font-weight: var(--ha-font-weight-normal, 400);
    gap: 16px;
    min-height: 44px;
    padding: 0 14px;
  }

  .style-menu .target:hover {
    background: ${FILL};
  }

  .style-menu .target span {
    flex: 1;
    white-space: nowrap;
  }

  .style-menu .target .target-icon,
  .style-menu .target .check {
    --mdc-icon-size: 24px;
  }

  .style-menu .target .check {
    color: var(--secondary-text-color);
    display: inline-flex;
  }

  .style-menu .target[aria-pressed="true"] .check {
    color: var(--voice-announcement-target-color, var(--primary-color));
  }

  /* Messages */

  :host([has-tts]) .message-box {
    display: block;
  }

  .message-box {
    align-self: start;
    background: var(
      --voice-announcement-input-background,
      var(--ha-color-form-background, var(--secondary-background-color))
    );
    border: var(--voice-announcement-input-border, 0);
    border-radius: var(--voice-announcement-input-border-radius, var(--ha-border-radius-lg, 12px));
    grid-area: message;
    overflow: hidden;
  }

  .message-box:has(.message:focus-visible) {
    box-shadow: inset 0 0 0 2px var(--primary-color);
  }

  .composer {
    align-items: center;
    height: 53px;
    margin: 0;
    padding-inline: 16px 8px;
  }

  :host([has-tts]) .composer {
    display: flex;
  }

  .message {
    background: transparent;
    border: 0;
    box-sizing: border-box;
    color: var(--primary-text-color);
    flex: 1;
    font: inherit;
    font-size: var(--ha-font-size-l, 16px);
    height: 100%;
    min-width: 0;
    outline: none;
    padding: 0;
  }

  .message::placeholder {
    color: var(--secondary-text-color);
    opacity: 1;
  }

  .send-button {
    align-items: center;
    background: var(--voice-announcement-send-color, var(--primary-color));
    border: 0;
    border-radius: 50%;
    color: var(--voice-announcement-send-icon-color, var(--text-primary-color, #fff));
    cursor: pointer;
    display: inline-flex;
    flex: none;
    height: 40px;
    justify-content: center;
    margin-inline-start: 8px;
    padding: 0;
    transition: background-color 180ms ease-in-out, color 180ms ease-in-out;
    width: 40px;
    --mdc-icon-size: 22px;
  }

  .send-button:disabled {
    background: transparent;
    color: var(--secondary-text-color);
    cursor: not-allowed;
  }

  .quick {
    flex-wrap: var(--voice-announcement-quick-wrap, nowrap);
    gap: 8px;
    justify-content: var(--voice-announcement-quick-justify, flex-start);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    padding: 3px 12px 12px;
    scrollbar-width: none;
  }

  :host([has-quick]) .quick {
    display: flex;
  }

  .quick-message {
    align-items: center;
    background: var(
      --voice-announcement-quick-background,
      var(--ha-card-background, var(--card-background-color, #fff))
    );
    border: 1px solid var(--outline-color, var(--divider-color));
    border-radius: var(--voice-announcement-quick-border-radius, 18px);
    box-sizing: border-box;
    color: var(--primary-text-color);
    cursor: pointer;
    display: inline-flex;
    flex: none;
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-normal, 400);
    gap: 8px;
    height: 36px;
    max-width: 100%;
    padding: 0 14px;
    transition: background-color 140ms ease;
  }

  .quick-message span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .quick-message ha-icon {
    --mdc-icon-size: 18px;
    color: var(--voice-announcement-quick-icon-color, var(--secondary-text-color));
    margin-inline-start: -4px;
  }

  .quick-message:hover {
    background-image: linear-gradient(
      color-mix(in srgb, var(--primary-text-color) 6%, transparent) 0 100%
    );
  }

  .target:disabled,
  .targets-menu:disabled,
  .select-all:disabled,
  .quick-message:disabled,
  .tab:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  /* What is playing, and where, stays readable while the speakers can't be changed. */
  :host([state="playing"]) .target[aria-pressed="true"]:disabled {
    opacity: 1;
  }

  /* With the message box closed, the tile keeps its quick messages at hand. */
  :host([has-tts]:not([composing])) .layout-horizontal .composer,
  :host([has-tts]:not([composing], [has-quick])) .layout-horizontal .message-box,
  :host([tab="voice"]) .layout-tabs .message-box,
  :host([tab="text"]) .layout-tabs :is(.button-frame, .cancel-button),
  :host([has-text]) .layout-composer .button-frame,
  :host(:not([has-text])) .layout-composer .send-button {
    display: none;
  }

  :host([has-tts]:not([composing])) .layout-horizontal .message-box {
    background: none;
    border: 0;
    border-radius: 0;
    margin-inline: calc(-1 * var(--card-padding));
  }

  :host([has-tts]:not([composing])) .layout-horizontal .quick {
    margin-block: -3px;
    padding: 3px var(--card-padding);
  }

  :host(:not([has-text])) .layout-composer .composer {
    padding-inline-end: 58px;
  }

  /* Tabs */

  .tabs {
    background: var(--voice-announcement-tabs-background, ${FILL});
    border-radius: var(--voice-announcement-tabs-border-radius, var(--ha-border-radius-lg, 12px));
    gap: 4px;
    grid-area: tabs;
    padding: 4px;
  }

  :host([has-tts]) .layout-tabs .tabs {
    display: flex;
  }

  .tab {
    align-items: center;
    background: transparent;
    border: 0;
    border-radius: calc(var(--voice-announcement-tabs-border-radius, var(--ha-border-radius-lg, 12px)) - 4px);
    color: var(--primary-text-color);
    cursor: pointer;
    display: inline-flex;
    flex: 1;
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    gap: 8px;
    height: 40px;
    justify-content: center;
    transition: background-color 180ms ease-in-out, color 180ms ease-in-out;
    --mdc-icon-size: 20px;
  }

  .tab[aria-selected="true"] {
    background: var(--voice-announcement-tab-selected-background, var(--primary-color));
    color: var(--voice-announcement-tab-selected-color, var(--text-primary-color, #fff));
  }
`;

const BADGE_CSS = `
  :host {
    display: inline-flex;
    max-width: 100%;
    vertical-align: middle;
    --voice-announcement-active-color: var(--voice-announcement-configured-color);
    --badge-background: var(
      --voice-announcement-badge-color,
      var(--ha-card-background, var(--card-background-color, #fff))
    );
    --voice-announcement-button-color: var(--badge-background);
    --voice-announcement-button-color-recording: var(
      --voice-announcement-badge-color-recording,
      color-mix(in srgb, var(--voice-announcement-active-color) 86%, #000)
    );
    --voice-announcement-button-color-playing: var(
      --voice-announcement-badge-color-playing,
      var(--badge-background)
    );
    --voice-announcement-button-icon-color: var(
      --voice-announcement-badge-icon-color,
      var(--voice-announcement-active-color)
    );
    --voice-announcement-pulse-size: 10px;
    --voice-announcement-halo-size: 14px;
  }

  ${BUTTON_STYLES}

  .record-button {
    aspect-ratio: auto;
    border: var(
      --voice-announcement-badge-border,
      var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0))
    );
    border-radius: var(--voice-announcement-badge-border-radius, var(--ha-badge-border-radius, 18px));
    box-shadow: var(--voice-announcement-badge-shadow, var(--ha-card-box-shadow, none));
    box-sizing: border-box;
    display: inline-flex;
    font: inherit;
    gap: 8px;
    height: var(--voice-announcement-badge-size, var(--ha-badge-size, 36px));
    justify-content: center;
    max-width: 100%;
    min-width: var(--voice-announcement-badge-size, var(--ha-badge-size, 36px));
  }

  .record-button.recording {
    border-color: transparent;
    transform: none;
  }

  .record-button ha-icon {
    flex: none;
    --mdc-icon-size: var(--voice-announcement-badge-icon-size, var(--ha-badge-icon-size, 18px));
  }

  .info {
    display: none;
    max-width: 180px;
    min-width: 0;
    text-align: start;
  }

  :host([show-text]) .record-button,
  .record-button.recording {
    padding: 0 12px 0 8px;
  }

  :host([show-text]) .info,
  .record-button.recording .info {
    display: grid;
  }

  .info > * {
    letter-spacing: 0.1px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .label {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-xs, 10px);
    font-weight: var(--ha-font-weight-medium, 500);
    line-height: 12px;
  }

  .content {
    color: var(--primary-text-color);
    font-size: var(--ha-badge-font-size, var(--ha-font-size-s, 12px));
    font-variant-numeric: tabular-nums;
    font-weight: var(--ha-font-weight-medium, 500);
    line-height: 14px;
  }

  .record-button.recording .info > * {
    color: inherit;
  }

  .live {
    clip-path: inset(50%);
    height: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }
`;

const STYLE_SHEETS = new Map();

function adoptStyles(root, css) {
  // Constructable sheets keep ha-card as the only child of the shadow root, the
  // structure UIX and card-mod expect, and are shared between all instances.
  if (!STYLE_SHEETS.has(css)) {
    const sheet = new CSSStyleSheet();
    // In a layer, so any rule from UIX or card-mod wins without !important or longer selectors.
    sheet.replaceSync(`@layer voice-announcement {${css}}`);
    STYLE_SHEETS.set(css, sheet);
  }
  root.adoptedStyleSheets = [STYLE_SHEETS.get(css)];
}

class VoiceAnnouncementCard extends HTMLElement {
  static async getConfigElement() {
    await customElements.whenDefined(EDITOR_TAG);
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig(hass) {
    return {
      type: `custom:${VOICE_ANNOUNCEMENT_TAG}`,
      entity_id: getDefaultEntityId(hass),
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = undefined;
    this._hass = undefined;
    this._targets = [];
    this._selected = [];
    this._state = "idle";
    this._status = "";
    this._timerText = "0:00";
    this._targetsSignature = "";
    this._labelsLanguage = undefined;
    this._tab = "voice";
    this._chunks = [];
    this._recorder = undefined;
    this._stream = undefined;
    this._audioContext = undefined;
    this._sourceNode = undefined;
    this._processorNode = undefined;
    this._silentGainNode = undefined;
    this._analyserNode = undefined;
    this._levelFrame = undefined;
    this._fallbackBuffers = [];
    this._fallbackSampleRate = 0;
    this._fallbackLength = 0;
    this._startedAt = 0;
    this._timer = undefined;
    this._maxTimer = undefined;
    this._errorTimer = undefined;
    this._stopPromise = undefined;
    this._startPromise = undefined;
    this._stopAfterStart = false;
    this._menuOpen = false;
    this._dragged = false;
    this._pressedAt = undefined;
  }

  setConfig(config) {
    this._validateConfig(config);
    this._config = { ...DEFAULT_CONFIG, ...config };
    this._targetOptions = new Map(getTargetItems(config).map((item) => [item.entity, item]));
    this._targets = [...this._targetOptions.keys()];
    const stored = this._hasPicker() ? readStorage(this._storageKey()) : null;
    const remembered = Array.isArray(stored)
      ? stored.filter((entityId) => this._targets.includes(entityId))
      : [];
    this._selected = this._hasPicker()
      ? stored === null
        ? [this._targets[0]]
        : remembered.slice(0, this._isSingleSelect() ? 1 : undefined)
      : [...this._targets];
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._updateUi();
  }

  getCardSize() {
    const base = ["vertical", "wide"].includes(this._getLayout()) ? 2 : 1;
    return base + Number(this._hasPicker()) + Number(this._hasTts()) + Number(this._quickMessages().length > 0);
  }

  getGridOptions() {
    if (this._isAutoHeight()) {
      return { columns: 12, rows: "auto", min_columns: 6 };
    }
    const isVertical = this._getLayout() === "vertical";
    return {
      columns: 6,
      rows: isVertical ? 2 : 1,
      min_columns: 3,
      min_rows: isVertical ? 2 : 1,
    };
  }

  connectedCallback() {
    this._observeRows();
    this._updateUi();
  }

  disconnectedCallback() {
    this._clearTimers();
    window.clearTimeout(this._errorTimer);
    this._resizeObserver?.disconnect();
    this._cleanupAudioGraph();
    this._stopTracks();
  }

  _t(key, vars) {
    return localize(this._hass, key, vars);
  }

  _getLayout() {
    const layout = CARD_LAYOUTS.includes(this._config?.layout) ? this._config.layout : "horizontal";
    // The message box and tabs layouts need text-to-speech; without it they fall back to a tile.
    return TEXT_LAYOUTS.includes(layout) && !this._hasTts() ? "horizontal" : layout;
  }

  _hasPicker() {
    return this._targets.length > 1;
  }

  _hasTts() {
    return Boolean(this._config?.tts_engine);
  }

  _quickMessages() {
    return this._hasTts() ? getQuickMessageItems(this._config) : [];
  }

  _isAutoHeight() {
    return this._hasPicker() || this._hasTts() || this._getLayout() === "wide";
  }

  _isWide() {
    return ["wide", "tabs"].includes(this._getLayout());
  }

  _isSingleSelect() {
    return this._config?.selection_mode === "single";
  }

  _storageKey() {
    // Sorted, so reordering the chips keeps the remembered selection.
    return `voice-announcement-targets:${this._config.selection_mode}:${[...this._targets].sort().join(",")}`;
  }

  _validateConfig(config) {
    const fail = (key, vars) => {
      throw new Error(this._t(key, vars));
    };
    if (!isPlainObject(config)) {
      fail("config.invalid");
    }
    if (config.entities !== undefined && !Array.isArray(config.entities)) {
      fail("config.list", { key: "entities" });
    }
    const items = getTargetItems(config);
    if (!items.length || items.some((item) => !item.entity.startsWith("media_player."))) {
      fail("config.entities");
    }
    if (items.length > MAX_TARGETS) {
      fail("config.max_targets", { count: MAX_TARGETS });
    }
    for (const item of items) {
      if (item.name !== undefined && typeof item.name !== "string") {
        fail("config.text", { key: `${item.entity} name` });
      }
      if (item.icon !== undefined && !normalizeIconName(item.icon)) {
        fail("config.icon", { key: `${item.entity} icon` });
      }
      if (item.color !== undefined && !isValidColor(item.color)) {
        fail("config.color", { key: `${item.entity} color` });
      }
    }
    const choices = {
      recording_mode: RECORDING_MODES,
      selection_mode: SELECTION_MODES,
      layout: CARD_LAYOUTS,
      target_style: TARGET_STYLES,
      input_profile: Object.keys(INPUT_PROFILES),
      output_profile: OUTPUT_PROFILES,
      transcoding: TRANSCODING_MODES,
    };
    for (const [key, allowed] of Object.entries(choices)) {
      if (config[key] !== undefined && !allowed.includes(config[key])) {
        fail("config.choice", { key, values: allowed.join(", ") });
      }
    }
    for (const key of ["microphone_icon", "speaker_icon"]) {
      if (config[key] !== undefined && !normalizeIconName(config[key])) {
        fail("config.icon", { key });
      }
    }
    if (config.active_color !== undefined && !isValidColor(config.active_color)) {
      fail("config.color", { key: "active_color" });
    }
    const maxDuration = Number(config.max_duration ?? DEFAULT_CONFIG.max_duration);
    const minDuration = Number(config.min_duration ?? DEFAULT_CONFIG.min_duration);
    const startDelay = Number(config.playback_start_delay ?? DEFAULT_CONFIG.playback_start_delay);
    if (!Number.isFinite(maxDuration) || maxDuration <= 0) {
      fail("config.max_duration");
    }
    if (!Number.isFinite(minDuration) || minDuration < 0 || maxDuration <= minDuration) {
      fail("config.min_duration");
    }
    if (!Number.isFinite(startDelay) || startDelay < 0) {
      fail("config.delay");
    }
    if (config.input_mime_candidates !== undefined && !isStringArray(config.input_mime_candidates)) {
      fail("config.list", { key: "input_mime_candidates" });
    }
    if (config.output_passthrough_rules !== undefined && !Array.isArray(config.output_passthrough_rules)) {
      fail("config.list", { key: "output_passthrough_rules" });
    }
    if (config.transcode_target !== undefined && !isPlainObject(config.transcode_target)) {
      fail("config.object", { key: "transcode_target" });
    }
    if (
      config.tts_engine !== undefined &&
      (typeof config.tts_engine !== "string" || !config.tts_engine.startsWith("tts."))
    ) {
      fail("config.tts_engine");
    }
    if (config.quick_messages !== undefined && !Array.isArray(config.quick_messages)) {
      fail("config.list", { key: "quick_messages" });
    }
    for (const item of config.quick_messages || []) {
      if (isPlainObject(item) ? typeof item.message !== "string" : typeof item !== "string") {
        fail("config.text", { key: "quick_messages" });
      }
      if (isPlainObject(item) && item.icon !== undefined && !normalizeIconName(item.icon)) {
        fail("config.icon", { key: `quick_messages ${item.message} icon` });
      }
    }
    for (const key of ["button_css", "status_css", "timer_css", "text_css", "tts_language", "tts_voice"]) {
      if (config[key] !== undefined && typeof config[key] !== "string") {
        fail("config.text", { key });
      }
    }
  }

  _render() {
    if (!this._card) {
      adoptStyles(this.shadowRoot, CARD_CSS);
      this._card = document.createElement("ha-card");
      this.shadowRoot.append(this._card);
    }
    const layout = this._getLayout();
    const targetStyle = getTargetStyle(this._config, layout);
    this._targetStyle = targetStyle;
    const container = document.createElement("div");
    container.className = `container layout-${layout}`;
    container.setAttribute("part", "container");
    container.innerHTML = `
      <div class="tabs" part="tabs" role="tablist">
        <button class="tab" part="tab tab-voice" type="button" role="tab" data-tab="voice">
          <ha-icon icon="mdi:microphone"></ha-icon><span></span>
        </button>
        <button class="tab" part="tab tab-text" type="button" role="tab" data-tab="text">
          <ha-icon icon="mdi:message-text-outline"></ha-icon><span></span>
        </button>
      </div>
      <div class="button-frame" part="button-frame">
        <button class="record-button" part="button" type="button" aria-pressed="false">
          <span class="center-pulse" part="center-pulse" aria-hidden="true"></span>
          <ha-icon part="button-icon" icon="${DEFAULT_CONFIG.microphone_icon}"></ha-icon>
        </button>
      </div>
      <span class="text-zone" part="text">
        <span class="status" part="status"></span>
        <span class="timer" part="timer"></span>
      </span>
      <span class="live" role="status"></span>
      <button class="cancel-button icon-button" part="cancel" type="button">
        <ha-icon icon="mdi:trash-can-outline"></ha-icon>
      </button>
      <button class="compose-toggle icon-button" part="compose-toggle" type="button" aria-expanded="false">
        <ha-icon icon="mdi:keyboard-outline"></ha-icon>
      </button>
      <div class="targets-section style-${targetStyle}" part="targets-section">
        <div class="targets-header" part="targets-header">
          <span class="section-label" part="section-label targets-label"></span>
          <button class="select-all" part="select-all" type="button" data-target="*"
            ${this._isSingleSelect() ? "hidden" : ""}></button>
        </div>
        <button class="targets-menu" part="targets-menu" type="button" aria-expanded="false">
          <ha-icon class="menu-icon" part="menu-icon" icon="mdi:speaker-multiple"></ha-icon>
          <span class="menu-text">
            <span class="menu-label" part="menu-label"></span>
            <span class="menu-value" part="menu-value"></span>
          </span>
          <ha-icon class="menu-arrow" part="menu-arrow" icon="mdi:chevron-down"></ha-icon>
        </button>
        <div class="targets" part="targets" role="group"></div>
      </div>
      <div class="message-box" part="message-box">
      <form class="composer" part="composer">
        <input class="message" part="input" type="text" maxlength="${MAX_MESSAGE_LENGTH}"
          enterkeyhint="send" autocomplete="off" />
        <button class="send-button" part="send" type="submit"><ha-icon icon="mdi:send"></ha-icon></button>
      </form>
      <div class="quick" part="quick" role="group">
        ${this._quickMessages()
          .map(
            ({ message, icon }) => `
              <button class="quick-message" part="quick-message" type="button" data-message="${escapeHtml(message)}">
                ${normalizeIconName(icon) ? `<ha-icon part="quick-icon" icon="${escapeHtml(normalizeIconName(icon))}"></ha-icon>` : ""}
                <span>${escapeHtml(message)}</span>
              </button>`
          )
          .join("")}
      </div>
      </div>
    `;
    // Only the container is swapped, so nodes UIX or card-mod injected next to it survive updates.
    if (this._container) {
      this._container.replaceWith(container);
    } else {
      this._card.append(container);
    }
    this._container = container;

    const query = (selector) => container.querySelector(selector);
    this._button = query(".record-button");
    this._iconElement = query('[part="button-icon"]');
    this._textElement = query(".text-zone");
    this._statusElement = query(".status");
    this._timerElement = query(".timer");
    this._liveElement = query(".live");
    this._cancelButton = query(".cancel-button");
    this._targetsSection = this._hasPicker() ? query(".targets-section") : undefined;
    this._targetsElement = this._hasPicker() ? query(".targets") : undefined;
    this._targetsMenu = query(".targets-menu");
    this._messageInput = query(".message");
    this._sendButton = query(".send-button");
    this._composeToggle = query(".compose-toggle");
    this._targetsSignature = "";
    this._labelsLanguage = undefined;
    this._resizeObserver?.disconnect();
    this._resizeObserver = new ResizeObserver(() => {
      this._updateColumns();
      this._rows().forEach((row) => this._updateFades(row));
    });
    this._observeRows();

    this.setAttribute("layout", layout);
    this.setAttribute("target-style", targetStyle);
    this.setAttribute("recording-mode", this._config.recording_mode);
    this.setAttribute("tab", this._tab);
    this.toggleAttribute("auto-height", this._isAutoHeight());
    this.toggleAttribute("has-targets", this._hasPicker());
    this.toggleAttribute("has-tts", this._hasTts());
    this.toggleAttribute("has-quick", this._quickMessages().length > 0);
    this.toggleAttribute("has-text", false);
    this.toggleAttribute("composing", false);
    this._applyStyles();
    this._attachHandlers();
    this._updateUi();
  }

  _attachHandlers() {
    const button = this._button;
    button.addEventListener("click", (event) => this._onClick(event));
    button.addEventListener("pointerdown", (event) => this._onPointerDown(event));
    button.addEventListener("pointerup", (event) => this._onPointerUp(event));
    button.addEventListener("pointercancel", () => this._onHoldEnd());
    button.addEventListener("keydown", (event) => this._onKey(event, true));
    button.addEventListener("keyup", (event) => this._onKey(event, false));
    button.addEventListener("blur", () => this._onHoldEnd());
    button.addEventListener("contextmenu", (event) => event.preventDefault());
    this._cancelButton?.addEventListener("click", () => this._cancelRecording());
    this._cancelButton?.addEventListener("pointerdown", (event) => {
      // With a second finger while the mic is held: cancel before the mic loses focus and sends.
      if (this._isHoldMode()) {
        event.preventDefault();
        this._cancelRecording();
      }
    });
    this._targetsSection?.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this._menuOpen) {
        event.stopPropagation();
        this._toggleMenu(false);
        this._targetsMenu.focus();
      }
    });
    this._targetsElement?.addEventListener("pointerdown", (event) => this._dragRow(event));
    this._targetsSection?.addEventListener("click", (event) => {
      if (this._dragged) {
        return;
      }
      if (event.target.closest(".targets-menu")) {
        this._toggleMenu(!this._menuOpen);
        return;
      }
      const chip = event.target.closest("[data-target]");
      if (chip && !chip.disabled) {
        this._toggleTarget(chip.dataset.target);
        if (this._menuOpen && this._isSingleSelect()) {
          this._toggleMenu(false);
          this._targetsMenu.focus();
        }
      }
    });
    if (!this._container) {
      return;
    }
    for (const row of this._rows()) {
      row.addEventListener("scroll", () => this._updateFades(row), { passive: true });
    }
    const quick = this._container.querySelector(".quick");
    quick.addEventListener("pointerdown", (event) => this._dragRow(event));
    quick.addEventListener("click", (event) => {
      if (this._dragged) {
        return;
      }
      const chip = event.target.closest("[data-message]");
      if (chip && !chip.disabled) {
        this._sendText(chip.dataset.message);
      }
    });
    this._container.querySelector(".tabs").addEventListener("click", (event) => {
      const tab = event.target.closest("[data-tab]");
      if (tab && !tab.disabled) {
        this._tab = tab.dataset.tab;
        this.setAttribute("tab", this._tab);
        this._updateUi();
        if (this._tab === "text") {
          this._messageInput.focus();
        }
      }
    });
    this._composeToggle.addEventListener("click", () => {
      const composing = !this.hasAttribute("composing");
      this.toggleAttribute("composing", composing);
      this._updateUi();
      if (composing) {
        this._messageInput.focus();
      }
    });
    this._messageInput.addEventListener("input", () => this._updateUi());
    this._container.querySelector(".composer").addEventListener("submit", (event) => {
      event.preventDefault();
      const message = this._messageInput.value;
      if (this._sendButton.disabled || !message.trim()) {
        return;
      }
      this._messageInput.value = "";
      this._sendText(message);
      this._messageInput.focus();
    });
  }

  _dragRow(event) {
    // Touch and trackpads scroll the row on their own; this lets a mouse drag it too.
    this._dragged = false;
    const row = event.currentTarget;
    if (event.pointerType !== "mouse" || event.button !== 0 || row.scrollWidth <= row.clientWidth) {
      return;
    }
    const start = event.clientX + row.scrollLeft;
    const move = (moveEvent) => {
      if (!this._dragged && Math.abs(moveEvent.clientX - event.clientX) > 5) {
        this._dragged = true;
      }
      if (this._dragged) {
        row.scrollLeft = start - moveEvent.clientX;
      }
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      // After the click that ends the drag, which must not pick a speaker.
      window.setTimeout(() => {
        this._dragged = false;
      });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  _toggleMenu(open) {
    this._menuOpen = open;
    this._updateUi();
  }

  _toggleTarget(entityId) {
    const available = this._targets.filter((target) => this._isAvailable(target));
    if (entityId === "*") {
      const allSelected = available.every((target) => this._selected.includes(target));
      this._selected = allSelected ? [] : available;
    } else if (this._isSingleSelect()) {
      this._selected = [entityId];
    } else if (this._selected.includes(entityId)) {
      this._selected = this._selected.filter((target) => target !== entityId);
    } else {
      this._selected = this._targets.filter(
        (target) => target === entityId || this._selected.includes(target)
      );
    }
    writeStorage(this._storageKey(), this._selected);
    this._updateUi();
  }

  _isAvailable(entityId) {
    const state = this._hass?.states?.[entityId]?.state;
    return state !== undefined && state !== "unavailable";
  }

  _activeTargets() {
    return this._selected.filter((entityId) => this._isAvailable(entityId));
  }

  _targetName(entityId) {
    return (
      this._targetOptions?.get(entityId)?.name ||
      this._hass?.states?.[entityId]?.attributes?.friendly_name ||
      entityId
    );
  }

  _targetLabel() {
    const targets = this._activeTargets();
    if (targets.length > 2) {
      return this._t("card.speakers", { count: targets.length });
    }
    return targets.map((entityId) => this._targetName(entityId)).join(", ");
  }

  _isHoldMode() {
    return this._config.recording_mode !== "toggle";
  }

  async _onClick(event) {
    event.preventDefault();
    if (this._isHoldMode()) {
      return;
    }
    if (this._state === "recording") {
      await this._stopRecording();
      return;
    }
    await this._startRecording();
  }

  async _onPointerDown(event) {
    if (!this._isHoldMode() || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this._pressedAt = [event.clientX, event.clientY];
    try {
      this._button.setPointerCapture(event.pointerId);
    } catch (_err) {
      // Pointer capture is not guaranteed in every webview.
    }
    await this._startRecording();
  }

  async _onPointerUp(event) {
    // The held button captures the pointer, so letting go over the cancel button is checked here.
    const cancel = this._cancelButton?.getBoundingClientRect();
    const [startX, startY] = this._pressedAt || [0, 0];
    if (
      this._isHoldMode() &&
      this._state === "recording" &&
      cancel?.width &&
      // In a tiny card both buttons can touch, and holding still must always send.
      Math.hypot(event.clientX - startX, event.clientY - startY) > CANCEL_SLIDE_PX &&
      event.clientX >= cancel.left &&
      event.clientX <= cancel.right &&
      event.clientY >= cancel.top &&
      event.clientY <= cancel.bottom
    ) {
      this._cancelRecording();
      return;
    }
    await this._onHoldEnd();
  }

  async _onKey(event, pressed) {
    if (event.key === "Escape" && pressed && this._state === "recording") {
      event.preventDefault();
      event.stopPropagation();
      this._cancelRecording();
      return;
    }
    if (!this._isHoldMode() || (event.key !== " " && event.key !== "Enter")) {
      return;
    }
    event.preventDefault();
    if (!pressed) {
      await this._onHoldEnd();
    } else if (!event.repeat) {
      await this._startRecording();
    }
  }

  async _onHoldEnd() {
    if (!this._isHoldMode()) {
      return;
    }
    if (this._state === "starting") {
      this._stopAfterStart = true;
      await this._startPromise;
    }
    if (this._state === "recording") {
      await this._stopRecording();
    }
  }

  async _startRecording() {
    if (this._startPromise) {
      return this._startPromise;
    }
    if (["starting", "recording", "uploading", "playing"].includes(this._state)) {
      return undefined;
    }
    if (!this._activeTargets().length) {
      return undefined;
    }
    if (!hasUserMediaSupport()) {
      this._setError(this._t(window.isSecureContext === false ? "error.insecure" : "error.unsupported"));
      return undefined;
    }

    window.clearTimeout(this._errorTimer);
    this._stopAfterStart = false;
    this._setState("starting", "card.starting");
    this._startPromise = this._doStartRecording();
    try {
      await this._startPromise;
    } finally {
      this._startPromise = undefined;
    }
    return undefined;
  }

  async _doStartRecording() {
    try {
      const requestedAt = performance.now();
      const stream = await this._getAudioStream();
      if (!this.isConnected) {
        stream.getTracks().forEach((track) => track.stop());
        this._setState("idle");
        return;
      }

      this._stream = stream;
      this._chunks = [];
      const openedAt = performance.now();
      await this._startBestRecorder(stream);
      this._startLevelMeter(stream);
      await this._waitForSound();
      if (!this.isConnected) {
        this._setState("idle");
        return;
      }
      this._startedAt = performance.now();
      this._timings = {
        microphone_ms: Math.round(openedAt - requestedAt),
        first_audio_ms: Math.round(this._startedAt - openedAt),
      };
      this._setState("recording", this._isHoldMode() ? "card.release" : "card.tap_send");
      this._startTimers();
      if (this._stopAfterStart) {
        this._stopAfterStart = false;
        await this._stopRecording();
      }
    } catch (err) {
      this._cleanupAudioGraph();
      this._stopTracks();
      this._setError(err, "error.start");
    }
  }

  // Until the microphone delivers sound, anything said would be missing from the message.
  async _waitForSound() {
    const startedAt = performance.now();
    let dataAt;
    while (
      this.isConnected &&
      !this._stopAfterStart &&
      performance.now() - startedAt < MICROPHONE_READY_TIMEOUT_MS
    ) {
      if (this._chunks.length || this._fallbackLength) {
        dataAt ??= performance.now();
      }
      const isMeasured = this._analyserNode && this._audioContext?.state === "running";
      const patienceMs = isMeasured ? MICROPHONE_SILENCE_MS : MICROPHONE_UNMEASURED_MS;
      if ((isMeasured && this._hasSound()) || performance.now() - dataAt >= patienceMs) {
        return;
      }
      await sleep(MICROPHONE_POLL_MS);
    }
  }

  _hasSound() {
    // A microphone that isn't delivering yet reads as exact zeros; a quiet room doesn't.
    const samples = new Float32Array(this._analyserNode.fftSize);
    this._analyserNode.getFloatTimeDomainData(samples);
    return samples.some((sample) => sample !== 0);
  }

  _cancelRecording() {
    if (this._state !== "recording") {
      return;
    }
    const recorder = this._recorder;
    this._clearTimers();
    this._recorder = undefined;
    this._stopPromise = undefined;
    try {
      if (recorder && recorder.state !== "inactive") {
        recorder.ondataavailable = null;
        recorder.stop();
      }
    } catch (_err) {
      // The recording is being thrown away, so a recorder that can't stop doesn't matter.
    }
    this._cleanupAudioGraph();
    this._stopTracks();
    this._chunks = [];
    this._fallbackBuffers = [];
    this._fallbackLength = 0;
    this._timerText = "0:00";
    this._flashStatus("card.cancelled");
  }

  async _stopRecording() {
    if (this._state !== "recording" || !this._recorder) {
      return;
    }

    const recorder = this._recorder;
    const stopPromise = this._stopPromise;
    const targets = this._activeTargets();
    const stoppedAt = performance.now();
    const duration = (stoppedAt - this._startedAt) / 1000;
    this._clearTimers();
    this._setState("uploading", "card.finishing");
    await yieldToUi();

    try {
      try {
        if (recorder.state !== "inactive") {
          try {
            recorder.requestData?.();
          } catch (_err) {
            // Some WebViews throw while the recorder is already stopping.
          }
          recorder.stop();
        }
        if (stopPromise) {
          await withTimeout(stopPromise, RECORDING_STOP_TIMEOUT_MS, "MediaRecorder stop");
        }
      } catch (err) {
        this._setError(err, "error.stop");
        return;
      } finally {
        this._cleanupAudioGraph();
        this._stopTracks();
      }

      if (duration < Number(this._config.min_duration)) {
        this._setError(this._t("error.too_short"));
        return;
      }

      try {
        this._setState("uploading", "card.sending");
        await yieldToUi();
        const blob = await this._buildRecordingBlob(recorder);
        if (blob.size === 0) {
          throw this._localizedError("error.empty");
        }
        this._timings.stop_ms = Math.round(performance.now() - stoppedAt);
        // The integration can start connecting to the speakers during the upload.
        const wasPlaying = this._playingSpeakers(targets);
        const uploadedAt = performance.now();
        const result = await this._uploadRecording(blob, duration, targets);
        console.debug("Voice Announcement: recording sent", {
          ...this._timings,
          upload_ms: Math.round(performance.now() - uploadedAt),
          server: result.timings,
        });
        if (this._config.auto_play !== false) {
          this._setState("playing", "card.starting_playback");
          await this._followPlayback({
            request: this._playMedia(
              { recording_id: result.recording_id },
              result.media_source_id,
              result.media_content_type,
              targets
            ),
            targets,
            wasPlaying,
            duration,
            statusKey: "card.playing",
          });
          this._setState("idle");
        } else {
          this._flashStatus("card.sent");
        }
      } catch (err) {
        this._setError(err, "error.send");
      }
    } finally {
      this._recorder = undefined;
      this._stopPromise = undefined;
      this._chunks = [];
      this._fallbackBuffers = [];
      this._fallbackLength = 0;
      this._timerText = "0:00";
      this._updateUi();
    }
  }

  async _getAudioStream() {
    const constraints = {
      audio: {
        channelCount: 1,
        echoCancellation: !recordsRawAudio(),
        noiseSuppression: true,
        autoGainControl: true,
        sampleRate: 24000,
      },
    };
    try {
      return await this._requestUserMedia(constraints);
    } catch (err) {
      if (err?.name === "OverconstrainedError" || err?.name === "ConstraintNotSatisfiedError") {
        return this._requestUserMedia({ audio: true });
      }
      throw err;
    }
  }

  _requestUserMedia(constraints) {
    if (navigator.mediaDevices?.getUserMedia) {
      return navigator.mediaDevices.getUserMedia(constraints);
    }
    const legacyGetUserMedia =
      navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
    return new Promise((resolve, reject) => {
      legacyGetUserMedia.call(navigator, constraints, resolve, reject);
    });
  }

  async _startBestRecorder(stream) {
    if (typeof MediaRecorder !== "undefined") {
      try {
        this._startMediaRecorder(stream);
        return;
      } catch (err) {
        console.warn("Voice Announcement: MediaRecorder failed, using WAV fallback", err);
      }
    }
    await this._startWavFallbackRecorder(stream);
  }

  _startMediaRecorder(stream) {
    const mimeType = pickSupportedMimeType(getInputMimeCandidates(this._config));
    const recorder = new MediaRecorder(stream, {
      audioBitsPerSecond: AUDIO_BITS_PER_SECOND,
      ...(mimeType ? { mimeType } : {}),
    });
    this._recorder = recorder;
    this._stopPromise = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = (event) => reject(event.error || event);
    });
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this._chunks.push(event.data);
      }
    };
    recorder.start(RECORDING_TIMESLICE_MS);
  }

  async _startWavFallbackRecorder(stream) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      throw this._localizedError("error.unsupported");
    }

    let audioContext;
    try {
      audioContext = new AudioContextClass({ sampleRate: FALLBACK_SAMPLE_RATE });
    } catch (_err) {
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    const sourceNode = audioContext.createMediaStreamSource(stream);
    const processorNode = audioContext.createScriptProcessor(FALLBACK_BUFFER_SIZE, 1, 1);
    const silentGainNode = audioContext.createGain();
    silentGainNode.gain.value = 0;

    this._audioContext = audioContext;
    this._sourceNode = sourceNode;
    this._processorNode = processorNode;
    this._silentGainNode = silentGainNode;
    this._fallbackBuffers = [];
    this._fallbackSampleRate = audioContext.sampleRate;
    this._fallbackLength = 0;

    processorNode.onaudioprocess = (event) => {
      const copy = new Float32Array(event.inputBuffer.getChannelData(0));
      this._fallbackBuffers.push(copy);
      this._fallbackLength += copy.length;
    };

    sourceNode.connect(processorNode);
    processorNode.connect(silentGainNode);
    silentGainNode.connect(audioContext.destination);

    this._stopPromise = Promise.resolve();
    this._recorder = {
      mimeType: "audio/wav",
      state: "recording",
      stop() {
        this.state = "inactive";
      },
    };
  }

  _startLevelMeter(stream) {
    try {
      // The WAV fallback already has the microphone in an audio graph.
      if (!this._audioContext) {
        this._audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this._sourceNode = this._audioContext.createMediaStreamSource(stream);
        this._audioContext.resume().catch(() => undefined);
      }
      this._analyserNode = this._audioContext.createAnalyser();
      this._analyserNode.fftSize = 1024;
      this._sourceNode.connect(this._analyserNode);
    } catch (err) {
      // Only the glow depends on this: without a level it keeps pulsing on its own.
      console.warn("Voice Announcement: microphone level unavailable", err);
      return;
    }

    const samples = new Float32Array(this._analyserNode.fftSize);
    const minDecibels = LEVEL_MIN_DB - (recordsRawAudio() ? RAW_LEVEL_OFFSET_DB : 0);
    let level = 0;
    let halo = 0;
    let lastFrame = performance.now();
    const update = () => {
      this._levelFrame = requestAnimationFrame(update);
      // Browsers can hold the audio context until the first tap on the page has ended.
      const isRunning = this._audioContext.state === "running";
      this._button.classList.toggle("metered", isRunning);
      if (!isRunning) {
        return;
      }
      this._analyserNode.getFloatTimeDomainData(samples);
      const power = samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length;
      const decibels = 10 * Math.log10(power || Number.MIN_VALUE);
      const loudness = (decibels - minDecibels) / (LEVEL_MAX_DB - LEVEL_MIN_DB);
      const target = Math.min(1, Math.max(0, loudness)) ** LEVEL_CURVE;
      const now = performance.now();
      const follow = (value, attack, release) =>
        value + (target - value) * (1 - Math.exp((lastFrame - now) / (target > value ? attack : release)));
      level = follow(level, LEVEL_ATTACK_MS, LEVEL_RELEASE_MS);
      halo = follow(halo, HALO_ATTACK_MS, HALO_RELEASE_MS);
      lastFrame = now;
      this._button.style.setProperty("--voice-announcement-level", level.toFixed(3));
      this._button.style.setProperty("--voice-announcement-halo-level", halo.toFixed(3));
    };
    this._levelFrame = requestAnimationFrame(update);
  }

  _stopLevelMeter() {
    cancelAnimationFrame(this._levelFrame);
    this._levelFrame = undefined;
    this._button?.classList.remove("metered");
    this._button?.style.removeProperty("--voice-announcement-level");
    this._button?.style.removeProperty("--voice-announcement-halo-level");
  }

  _cleanupAudioGraph() {
    this._stopLevelMeter();
    if (this._processorNode) {
      this._processorNode.onaudioprocess = null;
    }
    for (const node of [this._processorNode, this._sourceNode, this._silentGainNode, this._analyserNode]) {
      try {
        node?.disconnect();
      } catch (_err) {
        // Disconnect can throw if the node was already disconnected.
      }
    }
    this._processorNode = undefined;
    this._sourceNode = undefined;
    this._silentGainNode = undefined;
    this._analyserNode = undefined;
    if (this._audioContext && this._audioContext.state !== "closed") {
      this._audioContext.close?.().catch(() => undefined);
    }
    this._audioContext = undefined;
  }

  async _buildRecordingBlob(recorder) {
    if (recorder.mimeType === "audio/wav" && this._chunks.length === 0) {
      return this._createWavBlob(this._fallbackBuffers, this._fallbackLength, this._fallbackSampleRate);
    }
    const blobType = recorder.mimeType || this._chunks.find((chunk) => chunk.type)?.type || "";
    return new Blob(this._chunks, { type: blobType });
  }

  async _createWavBlob(buffers, totalLength, sampleRate) {
    const rate = sampleRate || 44100;
    const wavBuffer = new ArrayBuffer(44 + totalLength * 2);
    const view = new DataView(wavBuffer);
    const writeAscii = (offset, value) => {
      for (let index = 0; index < value.length; index += 1) {
        view.setUint8(offset + index, value.charCodeAt(index));
      }
    };

    writeAscii(0, "RIFF");
    view.setUint32(4, 36 + totalLength * 2, true);
    writeAscii(8, "WAVE");
    writeAscii(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(36, "data");
    view.setUint32(40, totalLength * 2, true);

    let offset = 44;
    let lastYield = performance.now();
    for (const buffer of buffers) {
      for (let index = 0; index < buffer.length; index += 1) {
        const sample = Math.max(-1, Math.min(1, buffer[index]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
      if (performance.now() - lastYield > 12) {
        await yieldToUi();
        lastYield = performance.now();
      }
    }
    return new Blob([wavBuffer], { type: "audio/wav" });
  }

  _playingSpeakers(targets) {
    return new Set(targets.filter((entityId) => this._hass?.states?.[entityId]?.state === "playing"));
  }

  // Shows the playback as the speakers report it. The request alone isn't enough: some speakers
  // answer it before they start and others, like HomePods, only once they have finished.
  async _followPlayback({ request, targets, wasPlaying, duration, statusKey }) {
    let answeredAt;
    let error;
    request.then(
      () => {
        answeredAt = performance.now();
      },
      (err) => {
        error = err;
      }
    );
    // A speaker that was already playing something else can't tell when the message starts.
    const tracked = targets.filter((entityId) => !wasPlaying.has(entityId));
    const seen = new Set();
    const requestedAt = performance.now();
    const delayMs = Math.max(0, Number(this._config.playback_start_delay) * 1000);
    const durationMs = duration * 1000;
    let reportedAt;
    const check = () => {
      if (error) {
        throw error;
      }
      const playing = this._playingSpeakers(tracked);
      playing.forEach((entityId) => seen.add(entityId));
      if (seen.size) {
        reportedAt ??= performance.now();
      }
      return playing.size > 0;
    };

    while (!check()) {
      const elapsedMs = performance.now() - requestedAt;
      if (elapsedMs >= delayMs && (answeredAt || !tracked.length)) {
        break;
      }
      if (elapsedMs >= PLAYBACK_START_TIMEOUT_MS) {
        break;
      }
      await sleep(PLAYBACK_POLL_MS);
    }
    if (!seen.size && answeredAt - requestedAt >= Math.max(durationMs, delayMs)) {
      // It took as long as the message itself, so the speaker has already played it.
      return;
    }
    console.debug("Voice Announcement: playing", {
      reported: seen.size > 0,
      start_ms: Math.round(performance.now() - requestedAt),
    });

    const playingAt = performance.now();
    this._setState("playing", statusKey);
    const expectedMs = Math.max(PLAYBACK_STATUS_MIN_MS, durationMs + PLAYBACK_STATUS_PADDING_MS);
    for (;;) {
      await sleep(PLAYBACK_POLL_MS);
      const isPlaying = check();
      const elapsedMs = performance.now() - (reportedAt ?? playingAt);
      const hasEnded = seen.size
        ? !isPlaying && (seen.size === tracked.length || elapsedMs >= expectedMs)
        : elapsedMs >= expectedMs;
      if (hasEnded || elapsedMs >= expectedMs + PLAYBACK_OVERRUN_MS) {
        return;
      }
    }
  }

  async _uploadRecording(blob, duration, targets) {
    const mimeType = blob.type || "application/octet-stream";
    const formData = new FormData();
    // Targets go first so the integration knows where the upload is going while it arrives.
    formData.append("entity_id", targets.join(","));
    if (this._config.auto_play !== false && this._hass?.services?.voice_announcement?.play) {
      formData.append("play", "true");
      formData.append("announce", String(this._config.announce !== false));
    }
    formData.append("raw_audio", String(recordsRawAudio()));
    formData.append("client_timings", JSON.stringify(this._timings || {}));
    formData.append("file", blob, `announcement.${this._extensionForMime(mimeType)}`);
    formData.append("mime_type", mimeType);
    formData.append("duration", String(duration));
    formData.append("payload_version", "3");
    formData.append("audio_policy", JSON.stringify(this._buildAudioPolicy()));

    const controller = new AbortController();
    const options = { method: "POST", body: formData, signal: controller.signal };
    const request = this._hass?.fetchWithAuth
      ? this._hass.fetchWithAuth("/api/voice_announcement/upload", options)
      : fetch("/api/voice_announcement/upload", { credentials: "same-origin", ...options });
    const response = await withTimeout(request, UPLOAD_TIMEOUT_MS, "Upload request", () =>
      controller.abort()
    );
    if (!response.ok) {
      const detail = await withTimeout(response.text(), RESPONSE_BODY_TIMEOUT_MS, "Upload error");
      throw this._localizedError(UPLOAD_ERRORS[response.status] || "error.send", detail || response.statusText);
    }
    return withTimeout(response.json(), RESPONSE_BODY_TIMEOUT_MS, "Upload response");
  }

  _localizedError(key, detail) {
    return Object.assign(new Error(this._t(key)), {
      localized: true,
      detail: String(detail ?? "").trim().slice(0, MAX_ERROR_LENGTH),
    });
  }

  async _playMedia(serviceData, mediaContentId, mediaContentType, targets) {
    if (typeof this._hass?.callService !== "function") {
      throw this._localizedError("error.no_api");
    }
    // The integration's play service reports what is playing and where to its entities.
    if (this._hass.services?.voice_announcement?.play) {
      return this._hass
        .callService("voice_announcement", "play", {
          ...serviceData,
          entity_id: targets,
          announce: this._config.announce !== false,
        })
        .catch((err) => {
          throw this._localizedError("error.play", err?.message);
        });
    }
    // One call per speaker so announce mode is only requested where it is supported.
    await Promise.all(
      targets.map((entityId) => {
        const features = Number(this._hass.states[entityId]?.attributes?.supported_features) || 0;
        const announce = this._config.announce !== false && (features & MEDIA_ANNOUNCE_FEATURE) !== 0;
        return this._hass.callService("media_player", "play_media", {
          entity_id: entityId,
          media_content_id: mediaContentId,
          media_content_type: mediaContentType || "music",
          ...(announce ? { announce: true } : {}),
        });
      })
    ).catch((err) => {
      throw this._localizedError("error.play", err?.message);
    });
  }

  _ttsServiceData(message) {
    return {
      message,
      tts_engine: this._config.tts_engine,
      cache: this._config.tts_cache !== false,
      ...(this._config.tts_language ? { language: this._config.tts_language } : {}),
      ...(this._config.tts_voice ? { voice: this._config.tts_voice } : {}),
    };
  }

  _ttsMediaId(message) {
    const params = [
      ["message", message],
      ["cache", this._config.tts_cache === false ? "false" : "true"],
      ...(this._config.tts_language ? [["language", this._config.tts_language]] : []),
      ...(this._config.tts_voice ? [["tts_options", JSON.stringify({ voice: this._config.tts_voice })]] : []),
    ];
    const query = params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("&");
    return `media-source://tts/${this._config.tts_engine}?${query}`;
  }

  async _sendText(text) {
    const message = String(text || "").trim().slice(0, MAX_MESSAGE_LENGTH);
    const targets = this._activeTargets();
    if (!message || !targets.length || !this._hasTts() || !this._isIdle()) {
      return;
    }
    window.clearTimeout(this._errorTimer);
    try {
      this._setState("playing", "card.starting_playback");
      await this._followPlayback({
        wasPlaying: this._playingSpeakers(targets),
        request: this._playMedia(this._ttsServiceData(message), this._ttsMediaId(message), "music", targets),
        targets,
        duration: message.length / TTS_CHARS_PER_SECOND,
        statusKey: "card.speaking",
      });
      this._setState("idle");
    } catch (err) {
      this._setError(err, "error.send");
    }
  }

  _extensionForMime(mimeType) {
    const extensions = {
      "audio/mp4": "m4a",
      "audio/x-m4a": "m4a",
      "audio/ogg": "ogg",
      "audio/wav": "wav",
      "audio/mpeg": "mp3",
      "audio/mp3": "mp3",
      "audio/webm": "webm",
    };
    return extensions[String(mimeType || "").split(";")[0].toLowerCase()] || "bin";
  }

  _buildAudioPolicy() {
    const config = this._config;
    const policy = {
      input_profile: config.input_profile,
      output_profile: config.output_profile,
      transcoding: config.transcoding,
      input_mime_candidates: getInputMimeCandidates(config),
    };
    if (Array.isArray(config.output_passthrough_rules)) {
      policy.output_passthrough_rules = config.output_passthrough_rules.filter(isPlainObject);
    }
    if (isPlainObject(config.transcode_target)) {
      policy.transcode_target = { ...config.transcode_target };
    }
    return policy;
  }

  _startTimers() {
    this._clearTimers();
    this._updateTimer();
    this._timer = window.setInterval(() => this._updateTimer(), 250);
    this._maxTimer = window.setTimeout(
      () => this._stopRecording(),
      Number(this._config.max_duration) * 1000
    );
  }

  _clearTimers() {
    window.clearInterval(this._timer);
    window.clearTimeout(this._maxTimer);
    this._timer = undefined;
    this._maxTimer = undefined;
  }

  _updateTimer() {
    const elapsed = Math.max(0, (performance.now() - this._startedAt) / 1000);
    const format = (seconds) =>
      `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
    this._timerText = `${format(elapsed)} / ${format(Number(this._config.max_duration))}`;
    this._updateUi();
  }

  _stopTracks() {
    this._stream?.getTracks().forEach((track) => track.stop());
    this._stream = undefined;
  }

  _setState(state, statusKey) {
    this._state = state;
    this._statusElement?.removeAttribute("title");
    this._status = statusKey ? this._t(statusKey, { target: this._targetLabel() }) : "";
    this._updateUi();
  }

  _setError(err, fallbackKey) {
    this._state = "error";
    this._status = this._formatError(err, fallbackKey);
    // Technical details stay out of the status text but remain reachable as a tooltip.
    this._statusElement?.setAttribute("title", err?.detail || (err?.localized ? "" : err?.message) || "");
    this._updateUi();
    this._scheduleIdle();
  }

  _flashStatus(statusKey) {
    this._setState("done", statusKey);
    this._scheduleIdle();
  }

  _scheduleIdle() {
    window.clearTimeout(this._errorTimer);
    this._errorTimer = window.setTimeout(() => {
      if (this._state === "error" || this._state === "done") {
        this._setState("idle");
      }
    }, ERROR_STATUS_MS);
  }

  _formatError(err, fallbackKey) {
    if (typeof err === "string") {
      return err;
    }
    const keys = { NotAllowedError: "error.mic_denied", NotFoundError: "error.no_mic", TimeoutError: "error.timeout" };
    if (keys[err?.name]) {
      return this._t(keys[err.name]);
    }
    return err?.localized ? err.message : this._t(fallbackKey);
  }

  _isIdle() {
    return ["idle", "error", "done"].includes(this._state);
  }

  _isTextMode() {
    const layout = this._getLayout();
    return layout === "composer" || (layout === "tabs" && this._tab === "text");
  }

  _idleStatus() {
    if (!this._activeTargets().length) {
      return this._t("card.choose_target");
    }
    if (this._isTextMode()) {
      return this._t("card.idle_message");
    }
    return this._t(this._isHoldMode() ? "card.hold" : "card.toggle");
  }

  _updateLabels() {
    const language = getLanguage(this._hass);
    if (!this._messageInput || this._labelsLanguage === language) {
      return;
    }
    this._labelsLanguage = language;
    const placeholderKey =
      this._getLayout() === "composer"
        ? this._isHoldMode()
          ? "card.placeholder_hold"
          : "card.placeholder_toggle"
        : "card.placeholder";
    this._cancelButton.setAttribute("aria-label", this._t("card.cancel"));
    this._cancelButton.title = this._t("card.cancel");
    this._container.querySelector(".targets-header .section-label").textContent = this._t("card.targets_aria");
    this._container.querySelector(".menu-label").textContent = this._t("card.targets_aria");
    this._messageInput.placeholder = this._t(placeholderKey);
    this._messageInput.setAttribute("aria-label", this._t("card.placeholder"));
    this._sendButton.setAttribute("aria-label", this._t("card.send"));
    this._sendButton.title = this._t("card.send");
    this._container.querySelector('[data-tab="voice"] span').textContent = this._t("card.tab_voice");
    this._container.querySelector('[data-tab="text"] span').textContent = this._t("card.tab_text");
    this._container.querySelector(".quick").setAttribute("aria-label", this._t("card.quick_aria"));
  }

  _updateUi() {
    if (!this._button || !this._config) {
      return;
    }
    const busy = ["starting", "uploading", "playing"].includes(this._state);
    const isIdle = this._state === "idle" || this._state === "error" || this._state === "done";
    const showsTimer = this._state === "recording" || (this._state === "uploading" && this._timerText !== "0:00");
    const status = this._state === "idle" ? this._idleStatus() : this._status;

    this._button.classList.toggle("recording", this._state === "recording");
    this._button.classList.toggle("uploading", this._state === "uploading" || this._state === "starting");
    this._button.classList.toggle("playing", this._state === "playing");
    // Letting go of a disabled button can go unnoticed, so it stays enabled while it's held.
    const isHeld = this._state === "starting" && this._isHoldMode();
    this._button.disabled = (busy && !isHeld) || !this._hass || (isIdle && !this._activeTargets().length);
    this._button.setAttribute("aria-pressed", String(this._state === "recording"));
    this._button.setAttribute("aria-label", `${this._t("card.aria")}: ${status}`);
    this._button.title = status;
    const icon = this._stateIcon();
    if (this._iconElement.getAttribute("icon") !== icon) {
      this._iconElement.setAttribute("icon", icon);
    }
    this._statusElement.textContent = status;
    // Announced apart from the visible text, which can be inside the button and has a running timer.
    if (this._liveElement && this._liveElement.textContent !== status) {
      this._liveElement.textContent = status;
    }
    const [timer, limit] = showsTimer ? this._timerText.split(" / ") : [this._targetLabel()];
    this._timerElement.textContent = timer;
    if (limit) {
      const element = document.createElement("span");
      element.className = "timer-limit";
      element.setAttribute("part", "timer-limit");
      element.textContent = ` / ${limit}`;
      this._timerElement.append(element);
    }
    this.toggleAttribute("hide-timer", this._config.show_timer === false);
    this.setAttribute("state", this._state);
    this._updateTargets(isIdle);
    this._updateComposer(isIdle);
  }

  _stateIcon() {
    const configured = (key) => normalizeIconName(this._config[key]) || DEFAULT_CONFIG[key];
    if (this._state === "uploading") {
      return "mdi:progress-upload";
    }
    if (this._state === "playing") {
      return configured("speaker_icon");
    }
    if (this._state === "error") {
      return "mdi:alert-circle-outline";
    }
    if (this._state === "recording" && !this._isHoldMode()) {
      return "mdi:send";
    }
    return configured("microphone_icon");
  }

  _placeText() {
    // The wide button carries the status inside. Typing in the tabs layout hides that button.
    const parent =
      this._isWide() && !(this._getLayout() === "tabs" && this._tab === "text")
        ? this._button
        : this._container;
    if (this._textElement.parentElement !== parent) {
      parent.append(this._textElement);
    }
  }

  _updateComposer(isIdle) {
    if (!this._messageInput) {
      return;
    }
    this._updateLabels();
    this._placeText();
    const canSend = this._hasTts() && isIdle && Boolean(this._hass) && this._activeTargets().length > 0;
    const hasText = this._messageInput.value.trim().length > 0;
    this.toggleAttribute("has-text", hasText);
    this._sendButton.disabled = !canSend || !hasText;
    this._container.querySelectorAll(".quick-message").forEach((chip) => {
      chip.disabled = !canSend;
    });
    this._container.querySelectorAll("[data-tab]").forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.tab === this._tab));
      tab.disabled = !isIdle;
    });
    const composing = this.hasAttribute("composing");
    this._composeToggle.setAttribute("aria-expanded", String(composing));
    this._composeToggle.setAttribute("aria-label", this._t("card.write"));
    this._composeToggle.title = this._t("card.write");
    this._composeToggle.querySelector("ha-icon").setAttribute(
      "icon",
      composing ? "mdi:keyboard-off-outline" : "mdi:keyboard-outline"
    );
  }

  _updateTargets(enabled) {
    if (!this._targetsElement) {
      return;
    }
    const style = this._targetStyle;
    const single = this._isSingleSelect();
    const available = this._targets.filter((entityId) => this._isAvailable(entityId));
    const allSelected = available.length > 0 && available.every((entityId) => this._selected.includes(entityId));
    const showsIcons = style !== "row";
    const chips = [
      // The grid has this shortcut in its header.
      ...(single || style === "grid"
        ? []
        : [
            {
              id: "*",
              name: this._t("card.all"),
              icon: showsIcons ? "mdi:speaker-multiple" : "",
              pressed: allSelected,
              disabled: !available.length,
            },
          ]),
      ...this._targets.map((entityId) => {
        const options = this._targetOptions.get(entityId);
        return {
          id: entityId,
          name: this._targetName(entityId),
          icon: normalizeIconName(options?.icon) || (showsIcons ? "mdi:speaker" : ""),
          color: options?.color ? computeCssColor(options.color) : "",
          pressed: this._selected.includes(entityId) && this._isAvailable(entityId),
          disabled: !this._isAvailable(entityId),
        };
      }),
    ];
    // Rebuild only when the chips' content changes, so toggling a chip keeps keyboard focus.
    const signature = JSON.stringify(chips.map(({ name, icon, color }) => [name, icon, color]));
    const rebuild = signature !== this._targetsSignature;
    if (rebuild) {
      this._targetsSignature = signature;
      this._targetsElement.setAttribute("aria-label", this._t("card.targets_aria"));
      this._targetsElement.innerHTML = chips
        .map(
          (chip) => `
            <button class="target${chip.icon ? " has-icon" : ""}" part="target" type="button"
              data-target="${escapeHtml(chip.id)}"
              ${chip.color ? `style="--voice-announcement-target-color: ${escapeHtml(chip.color)}"` : ""}>
              ${chip.icon ? `<ha-icon class="target-icon" part="target-icon" icon="${escapeHtml(chip.icon)}"></ha-icon>` : ""}
              <span class="target-name" part="target-name">${escapeHtml(chip.name)}</span>
              <ha-icon class="check" part="target-check" icon="mdi:check"></ha-icon>
            </button>`
        )
        .join("");
    }
    this._targetsElement.querySelectorAll("[data-target]").forEach((element, index) => {
      const { pressed, disabled } = chips[index];
      element.setAttribute("aria-pressed", String(pressed));
      element.disabled = disabled || !enabled;
      const icon = this._checkIcon(pressed);
      const check = element.querySelector(".check");
      if (check.getAttribute("icon") !== icon) {
        check.setAttribute("icon", icon);
      }
    });

    if (rebuild) {
      this._updateColumns();
      requestAnimationFrame(() => {
        this._revealSelected();
        this._updateFades(this._targetsElement);
      });
    }

    const selectAll = this._targetsSection.querySelector(".select-all");
    selectAll.textContent = this._t(allSelected ? "card.none" : "card.all");
    selectAll.disabled = !enabled || !available.length;
    const isOpen = this._menuOpen && enabled;
    this._targetsMenu.setAttribute("aria-expanded", String(isOpen));
    this._targetsMenu.disabled = !enabled;
    this._targetsMenu.querySelector(".menu-value").textContent = this._targetLabel() || this._t("card.choose_target");
  }

  _rows() {
    return [this._targetsElement, this._container?.querySelector(".quick")].filter(Boolean);
  }

  _observeRows() {
    this._rows().forEach((row) => this._resizeObserver?.observe(row));
  }

  _updateFades(row) {
    // Rounding can leave the scroll position a pixel short of the end.
    const scrolled = Math.abs(row.scrollLeft);
    row.classList.toggle("fades-start", scrolled > 1);
    row.classList.toggle("fades-end", row.scrollWidth - row.clientWidth - scrolled > 1);
  }

  _updateColumns() {
    // As many columns as fit, then as few as still need the same rows: 4 speakers make 2 + 2, not 3 + 1.
    const minimum = { grid: 140, segmented: 72 }[this._targetStyle];
    const width = this._targetsElement?.clientWidth;
    if (!minimum || !width) {
      return;
    }
    const count = this._targetsElement.children.length;
    const fitting = Math.max(1, Math.floor((width + 8) / (minimum + 8)));
    const columns = Math.ceil(count / Math.ceil(count / fitting));
    this._targetsElement.style.setProperty("--columns", String(columns));
  }

  _revealSelected() {
    const row = this._targetsElement;
    const chip = row.querySelector('[aria-pressed="true"]');
    if (chip && chip.offsetLeft + chip.offsetWidth > row.clientWidth) {
      row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    }
  }

  _checkIcon(pressed) {
    if (this._targetStyle === "menu") {
      if (this._isSingleSelect()) {
        return pressed ? "mdi:radiobox-marked" : "mdi:radiobox-blank";
      }
      return pressed ? "mdi:checkbox-marked" : "mdi:checkbox-blank-outline";
    }
    return this._state === "playing" ? "mdi:volume-high" : "mdi:check";
  }

  _applyStyles() {
    this.style.setProperty("--voice-announcement-configured-color", computeCssColor(this._config.active_color));
    const styles = [
      [this._button, this._config.button_css, SAFE_BUTTON_CSS_PROPERTIES],
      [this._statusElement, this._config.status_css, SAFE_STATUS_CSS_PROPERTIES],
      [this._timerElement, this._config.timer_css, SAFE_STATUS_CSS_PROPERTIES],
      [this._textElement, this._config.text_css, SAFE_TEXT_CSS_PROPERTIES],
    ];
    for (const [element, css, allowed] of styles) {
      if (element) {
        element.style.cssText = sanitizeInlineCss(css, allowed);
      }
    }
  }
}

class VoiceAnnouncementBadge extends VoiceAnnouncementCard {
  static getStubConfig(hass) {
    return {
      type: `custom:${VOICE_ANNOUNCEMENT_BADGE_TAG}`,
      entity_id: getDefaultEntityId(hass),
    };
  }

  getCardSize() {
    return 1;
  }

  _hasPicker() {
    return false;
  }

  _hasTts() {
    return false;
  }

  _render() {
    if (!this._button) {
      adoptStyles(this.shadowRoot, BADGE_CSS);
      this.shadowRoot.innerHTML = `
        <button class="record-button" part="badge button" type="button" aria-pressed="false">
          <span class="center-pulse" part="center-pulse" aria-hidden="true"></span>
          <ha-icon part="badge-icon button-icon" icon="${DEFAULT_CONFIG.microphone_icon}"></ha-icon>
          <span class="info" part="info">
            <span class="label" part="label"></span>
            <span class="content" part="content"></span>
          </span>
        </button>
        <span class="live" role="status"></span>
        <span hidden part="status"></span>
        <span hidden part="timer"></span>
      `;
      this._button = this.shadowRoot.querySelector(".record-button");
      this._iconElement = this.shadowRoot.querySelector("ha-icon");
      this._statusElement = this.shadowRoot.querySelector('[part="status"]');
      this._timerElement = this.shadowRoot.querySelector('[part="timer"]');
      this._liveElement = this.shadowRoot.querySelector(".live");
      this._labelElement = this.shadowRoot.querySelector(".label");
      this._contentElement = this.shadowRoot.querySelector(".content");
      this._attachHandlers();
    }
    this.toggleAttribute("show-text", this._config.show_text === true);
    this.setAttribute("recording-mode", this._config.recording_mode);
    this._applyStyles();
    this._updateUi();
  }

  _updateUi() {
    super._updateUi();
    if (!this._button || !this._config) {
      return;
    }
    const target = this._targetLabel();
    const content = {
      idle: target || this._t("card.choose_target"),
      recording: this._timerText.split(" / ")[0],
      playing: this._t("card.playing_short"),
    };
    this._labelElement.textContent = this._state === "idle" ? this._t("card.announce") : target;
    this._contentElement.textContent = content[this._state] ?? this._status;
    if (this._state === "recording") {
      this._button.title = `${this._status} ${this._timerText}`;
    }
  }
}

// Drawings for the native image picker, in the size and tones of Home Assistant's own.
// Each shape is x, y, width, height, radius and whether it stands out.
const PREVIEWS = {
  horizontal: [[8, 8, 12, 12, 6, 1], [25, 9, 28, 4, 2, 1], [25, 16, 42, 3, 1.5], [8, 26, 24, 9, 3, 1], [35, 26, 24, 9, 3], [62, 26, 24, 9, 3], [8, 40, 78, 12, 4]],
  vertical: [[36, 7, 22, 15, 6, 1], [38, 25, 18, 3, 1.5, 1], [8, 32, 24, 8, 3, 1], [35, 32, 24, 8, 3], [62, 32, 24, 8, 3], [8, 44, 78, 9, 3]],
  wide: [[8, 8, 78, 13, 5], [10, 10, 18, 9, 3.5, 1], [8, 25, 78, 13, 5, 1], [8, 42, 78, 10, 4]],
  composer: [[8, 8, 30, 4, 2, 1], [8, 15, 22, 3, 1.5], [8, 23, 24, 9, 3, 1], [35, 23, 24, 9, 3], [62, 23, 24, 9, 3], [8, 37, 78, 15, 4], [73, 39.5, 10, 10, 5, 1]],
  tabs: [[8, 8, 78, 11, 4], [10, 10, 37, 7, 2.5, 1], [8, 24, 24, 9, 3, 1], [35, 24, 24, 9, 3], [62, 24, 24, 9, 3], [8, 38, 78, 14, 4, 1]],
  row: [[8, 23, 26, 14, 5, 1], [38, 23, 26, 14, 5], [68, 23, 18, 14, 5]],
  grid: [[8, 12, 24, 16, 4, 1], [35, 12, 24, 16, 4], [62, 12, 24, 16, 4], [8, 32, 24, 16, 4], [35, 32, 24, 16, 4], [62, 32, 24, 16, 4]],
  segmented: [[8, 18, 78, 24, 7], [10.5, 20.5, 19, 19, 5, 1], [36, 28, 10, 4, 2], [55, 28, 10, 4, 2], [73, 28, 10, 4, 2]],
  menu: [[8, 8, 78, 14, 4, 1], [12, 28, 6, 6, 1.5, 1], [23, 29.5, 34, 3, 1.5], [12, 38, 6, 6, 1.5], [23, 39.5, 26, 3, 1.5], [12, 48, 6, 6, 1.5], [23, 49.5, 30, 3, 1.5]],
};

function previewImage(name) {
  const draw = (paper, ink, border, soft, strong) => {
    const shapes = PREVIEWS[name]
      .map(
        ([x, y, width, height, radius, stands]) =>
          `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${ink}" fill-opacity="${stands ? strong : soft}"/>`
      )
      .join("");
    return `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="94" height="60" viewBox="0 0 94 60" fill="none">` +
        `<rect width="94" height="60" rx="8" fill="${paper}"/>` +
        `<rect x="0.5" y="0.5" width="93" height="59" rx="7.5" stroke="${ink}" stroke-opacity="${border}"/>` +
        `${shapes}</svg>`
    )}`;
  };
  return {
    src: draw("white", "black", 0.12, 0.12, 0.32),
    src_dark: draw("#1C1C1C", "white", 0.24, 0.24, 0.48),
  };
}

class VoiceAnnouncementCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = undefined;
    this._config = undefined;
    this._form = undefined;
    this._language = undefined;
    this._engineLanguages = {};
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._form) {
      this._render();
      return;
    }
    this._form.hass = hass;
    if (hass?.locale?.language !== this._language) {
      this._language = hass?.locale?.language;
      this._form.schema = this._schema();
    }
  }

  setConfig(config) {
    this._config = { ...config };
    if (this._form) {
      this._form.schema = this._schema();
      this._form.data = this._formData();
    } else {
      this._render();
    }
  }

  async _render() {
    if (!this._hass || !this._config || this._form) {
      return;
    }
    await this._ensureFormLoaded();
    if (this._form) {
      return;
    }
    const form = document.createElement("ha-form");
    form.computeLabel = (schema) => this._computeLabel(schema);
    form.computeHelper = (schema) => this._computeHelper(schema);
    form.addEventListener("value-changed", (event) => this._valueChanged(event.detail.value));
    form.hass = this._hass;
    form.schema = this._schema();
    form.data = this._formData();
    this._language = this._hass.locale?.language;
    this._form = form;
    this.shadowRoot.replaceChildren(form);
  }

  async _ensureFormLoaded() {
    if (customElements.get("ha-form")) {
      return;
    }
    // ha-form is lazy-loaded by Home Assistant; loading a built-in card editor registers it.
    const helpers = await window.loadCardHelpers?.();
    const card = await helpers?.createCardElement({ type: "entities", entities: [] });
    await card?.constructor?.getConfigElement?.();
    await customElements.whenDefined("ha-form");
  }

  _t(key, vars) {
    return localize(this._hass, key, vars);
  }

  _isBadge() {
    return this._config?.type === `custom:${VOICE_ANNOUNCEMENT_BADGE_TAG}`;
  }

  _options(values, prefix) {
    return values.map((value) => ({ value, label: this._t(`${prefix}${value}`) }));
  }

  _pictures(values, prefix) {
    return {
      select: {
        mode: "box",
        box_max_columns: 2,
        options: this._options(values, prefix).map((option) => ({
          ...option,
          image: previewImage(option.value),
          disabled: TEXT_LAYOUTS.includes(option.value) && !this._config?.tts_engine,
        })),
      },
    };
  }

  _schema() {
    const isBadge = this._isBadge();
    const cardOnly = (fields) => (isBadge ? [] : fields);
    const number = (min, max, step) => ({
      number: { mode: "box", min, max, step, unit_of_measurement: "s" },
    });
    const styles = ["button_css", "status_css", "timer_css", "text_css"].filter((name) => this._config?.[name]);
    const transcodeField = (name) => ({
      name,
      selector: {
        select: {
          mode: "dropdown",
          options: TRANSCODE_FIELDS[name].options.map((value) => ({
            value,
            label: name === "transcode_channels" ? this._t(`channels.${value}`) : value.toUpperCase(),
          })),
        },
      },
    });

    return [
      {
        name: "entities",
        required: true,
        selector: {
          object: {
            multiple: true,
            label_field: "entity",
            description_field: "name",
            fields: {
              entity: {
                label: this._t("label.target"),
                required: true,
                selector: { entity: { filter: [{ domain: "media_player" }] } },
              },
              name: {
                label: this._t("label.target_name"),
                description: this._t("helper.target_name"),
                selector: { text: {} },
              },
              icon: { label: this._t("label.target_icon"), selector: { icon: {} } },
              color: { label: this._t("label.target_color"), selector: { ui_color: {} } },
            },
          },
        },
      },
      ...cardOnly([
        { name: "layout", required: true, selector: this._pictures(CARD_LAYOUTS, "option.") },
      ]),
      {
        name: "recording_mode",
        required: true,
        selector: { button_toggle: { options: this._options(RECORDING_MODES, "option.") } },
      },
      ...cardOnly(
        getTargets(this._config).length > 1
          ? [
              {
                name: "speakers",
                type: "expandable",
                flatten: true,
                icon: "mdi:speaker-multiple",
                schema: [
                  {
                    name: "target_style",
                    required: true,
                    selector: this._pictures(TARGET_STYLES, "target_style."),
                  },
                  {
                    name: "selection_mode",
                    required: true,
                    selector: { button_toggle: { options: this._options(SELECTION_MODES, "option.") } },
                  },
                ],
              },
            ]
          : []
      ),
      ...cardOnly([
        {
          name: "tts",
          type: "expandable",
          flatten: true,
          icon: "mdi:message-text-outline",
          schema: [
            { name: "tts_engine", selector: { entity: { filter: [{ domain: "tts" }] } } },
            {
              name: "",
              type: "grid",
              schema: [
                {
                  name: "tts_language",
                  selector: {
                    select: { mode: "dropdown", custom_value: true, options: this._ttsLanguageOptions() },
                  },
                },
                { name: "tts_voice", selector: { text: {} } },
              ],
            },
            { name: "tts_cache", selector: { boolean: {} } },
            {
              name: "quick_messages",
              selector: {
                object: {
                  multiple: true,
                  label_field: "message",
                  fields: {
                    message: { label: this._t("label.quick_message"), required: true, selector: { text: {} } },
                    icon: { label: this._t("label.quick_icon"), selector: { icon: {} } },
                  },
                },
              },
            },
          ],
        },
      ]),
      {
        name: "appearance",
        type: "expandable",
        flatten: true,
        icon: "mdi:palette-outline",
        schema: [
          {
            name: "",
            type: "grid",
            schema: [
              { name: "microphone_icon", selector: { icon: {} } },
              { name: "speaker_icon", selector: { icon: {} } },
            ],
          },
          { name: "active_color", selector: { ui_color: { default_color: DEFAULT_CONFIG.active_color } } },
          { name: isBadge ? "show_text" : "show_timer", selector: { boolean: {} } },
        ],
      },
      {
        name: "recording",
        type: "expandable",
        flatten: true,
        icon: "mdi:microphone-settings",
        schema: [
          {
            name: "",
            type: "grid",
            schema: [
              { name: "max_duration", selector: number(1, 120, 1) },
              { name: "min_duration", selector: number(0, 30, 0.1) },
            ],
          },
          { name: "auto_play", selector: { boolean: {} } },
          { name: "announce", selector: { boolean: {} } },
          { name: "playback_start_delay", selector: number(0, 15, 0.1) },
        ],
      },
      {
        name: "audio",
        type: "expandable",
        flatten: true,
        icon: "mdi:waveform",
        schema: [
          {
            name: "input_profile",
            selector: { select: { mode: "dropdown", options: this._options(Object.keys(INPUT_PROFILES), "input.") } },
          },
          {
            name: "output_profile",
            selector: { select: { mode: "dropdown", options: this._options(OUTPUT_PROFILES, "output.") } },
          },
          {
            name: "transcoding",
            selector: { select: { mode: "dropdown", options: this._options(TRANSCODING_MODES, "transcoding.") } },
          },
          {
            name: "input_mime_candidates",
            selector: { select: { multiple: true, reorder: true, mode: "dropdown", options: INPUT_MIME_OPTIONS } },
          },
          {
            name: "",
            type: "grid",
            schema: Object.keys(TRANSCODE_FIELDS).map(transcodeField),
          },
          { name: "output_passthrough_rules", selector: { object: {} } },
        ],
      },
      // UIX and card-mod style everything; these fields only stay for the cards that use them.
      ...(styles.length
        ? [
            {
              name: "styles",
              type: "expandable",
              flatten: true,
              icon: "mdi:code-braces",
              schema: styles.map((name) => ({ name, selector: { text: { multiline: true } } })),
            },
          ]
        : []),
    ];
  }

  _formData() {
    const config = this._config || {};
    const target = isPlainObject(config.transcode_target) ? config.transcode_target : {};
    const data = {
      ...DEFAULT_CONFIG,
      ...config,
      entities: getTargetItems(config),
      quick_messages: getQuickMessageItems(config),
      target_style: getTargetStyle(config, config.layout),
      tts_language: config.tts_language ?? "",
    };
    for (const [name, field] of Object.entries(TRANSCODE_FIELDS)) {
      data[name] = target[field.key] === undefined ? undefined : String(target[field.key]);
    }
    return data;
  }

  _valueChanged(value) {
    const next = { ...this._config };
    const isEmpty = (item) =>
      item === undefined || item === null || item === "" || (Array.isArray(item) && !item.length);

    for (const key of Object.keys(DEFAULT_CONFIG)) {
      const item = value[key];
      if (isEmpty(item) || item === DEFAULT_CONFIG[key]) {
        delete next[key];
      } else {
        next[key] = item;
      }
    }

    // The form shows the style each layout comes with; only a different one is a choice to keep.
    const inherited = getTargetStyle(this._config, this._config.layout);
    const followsLayout = !this._config.target_style && (value.target_style ?? inherited) === inherited;
    if (followsLayout || value.target_style === getTargetStyle({}, next.layout)) {
      delete next.target_style;
    } else {
      next.target_style = value.target_style;
    }

    const quickMessages = getQuickMessageItems({ quick_messages: value.quick_messages ?? [] }).map((item) =>
      item.icon ? { message: item.message, icon: item.icon } : item.message
    );
    if (quickMessages.length) {
      next.quick_messages = quickMessages;
    } else {
      delete next.quick_messages;
    }

    // Speakers without overrides are stored as plain entity ids to keep the YAML short.
    next.entities = getTargetItems({ entities: value.entities ?? [] }).map((item) => {
      const clean = Object.fromEntries(Object.entries(item).filter(([, option]) => !isEmpty(option)));
      return Object.keys(clean).length === 1 ? clean.entity : clean;
    });
    delete next.entity_id;

    for (const key of [
      "input_mime_candidates",
      "output_passthrough_rules",
      "tts_engine",
      "tts_language",
      "tts_voice",
    ]) {
      if (isEmpty(value[key])) {
        delete next[key];
      } else {
        next[key] = value[key];
      }
    }

    const transcodeTarget = {};
    for (const [name, field] of Object.entries(TRANSCODE_FIELDS)) {
      if (!isEmpty(value[name])) {
        transcodeTarget[field.key] = ["sample_rate", "channels"].includes(field.key)
          ? Number(value[name])
          : value[name];
      }
    }
    if (Object.keys(transcodeTarget).length) {
      next.transcode_target = transcodeTarget;
    } else {
      delete next.transcode_target;
    }

    if (JSON.stringify(next) === JSON.stringify(this._config)) {
      return;
    }
    this._config = next;
    this._form.schema = this._schema();
    this._form.data = this._formData();
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config: next }, bubbles: true, composed: true })
    );
  }

  _ttsLanguageOptions() {
    // HA's language selector can't be cleared once set, so "engine default" is an explicit option.
    const engine = this._config?.tts_engine;
    if (engine && this._hass && !this._engineLanguages[engine]) {
      this._engineLanguages[engine] = [];
      this._hass
        .callWS({ type: "tts/engine/get", engine_id: engine })
        .then((result) => {
          this._engineLanguages[engine] = result?.provider?.supported_languages || [];
          if (this._form) {
            this._form.schema = this._schema();
          }
        })
        .catch(() => undefined);
    }
    const codes = [...(this._engineLanguages[engine] || [])];
    if (this._config?.tts_language && !codes.includes(this._config.tts_language)) {
      codes.unshift(this._config.tts_language);
    }
    let names;
    try {
      names = new Intl.DisplayNames([getLanguage(this._hass)], { type: "language" });
    } catch (_err) {
      names = undefined;
    }
    const label = (code) => {
      try {
        const name = names?.of(code);
        return name && name !== code ? `${name} (${code})` : code;
      } catch (_err) {
        return code;
      }
    };
    return [
      { value: "", label: this._t("option.engine_default") },
      ...codes.map((code) => ({ value: code, label: label(code) })).sort((a, b) => a.label.localeCompare(b.label)),
    ];
  }

  _computeLabel(schema) {
    if (schema.type === "expandable") {
      return this._t(`editor.${schema.name}`);
    }
    return this._t(`label.${schema.name}`);
  }

  _computeHelper(schema) {
    const name = schema.name;
    if (name === "input_profile") {
      const mime = pickSupportedMimeType(getInputMimeCandidates(this._config));
      return this._t("helper.input_profile", { mime: mime || this._t("helper.browser_default") });
    }
    if (name === "output_profile") {
      return this._t(`output.${this._config?.output_profile || DEFAULT_CONFIG.output_profile}.desc`);
    }
    if (name === "transcoding") {
      return this._t(`transcoding.${this._config?.transcoding || DEFAULT_CONFIG.transcoding}.desc`);
    }
    if (String(name).startsWith("transcode_")) {
      return this._t("helper.transcode");
    }
    if (String(name).endsWith("_css")) {
      return this._t("helper.css");
    }
    if (name === "layout" && this._config?.tts_engine) {
      return undefined;
    }
    const key = `helper.${name}`;
    const text = this._t(key);
    return text === key ? undefined : text;
  }
}

function defineElements() {
  for (const [tag, element] of [
    [VOICE_ANNOUNCEMENT_TAG, VoiceAnnouncementCard],
    [EDITOR_TAG, VoiceAnnouncementCardEditor],
    [VOICE_ANNOUNCEMENT_BADGE_TAG, VoiceAnnouncementBadge],
  ]) {
    if (!window.customElements.get(tag)) {
      window.customElements.define(tag, element);
    }
  }
}

defineElements();
// The frontend loads this module in parallel with its own bundle, which may then replace
// window.customElements with a scoped-registry polyfill. Define again once the app is up.
window.customElements.whenDefined("home-assistant").then(defineElements);

function registerPickerEntry(collectionName, type, name, description) {
  const collection = (window[collectionName] = window[collectionName] || []);
  const entry = {
    type,
    name,
    description,
    preview: false,
    documentationURL: DOCUMENTATION_URL,
    getEntitySuggestion: (_hass, entityId) =>
      entityId?.startsWith("media_player.")
        ? { config: { type: `custom:${type}`, entity_id: entityId } }
        : null,
  };
  const index = collection.findIndex((item) => item?.type === type);
  if (index >= 0) {
    collection[index] = entry;
  } else {
    collection.push(entry);
  }
}

registerPickerEntry("customCards", VOICE_ANNOUNCEMENT_TAG, "Voice Announcement", localize(undefined, "picker.card"));
registerPickerEntry(
  "customBadges",
  VOICE_ANNOUNCEMENT_BADGE_TAG,
  "Voice Announcement",
  localize(undefined, "picker.badge")
);
