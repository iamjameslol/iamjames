/* Fish Audio text-to-speech helper. Shared by the local Express server and the Vercel function. */
"use strict";

/** Fish Audio free TTS model. Unknown model names fall back to paid s3-pro, so keep the exact spelling. */
const DEFAULT_MODEL = "s3-pro-free";

/** Voices checked against Fish Audio's public voice catalog. */
const VOICES = [
  { id: "933563129e564b19a115bedd57b7406a", name: "Sarah" },
  { id: "b347db033a6549378b48d00acb0d06cd", name: "Selene" },
  { id: "e3cd384158934cc9a01029cd7d278634", name: "Laura" },
  { id: "9a9cf47702da476aa4629e2506d4a857", name: "Hannah" },
  { id: "536d3a5e000945adb7038665781a4aca", name: "Ethan" },
  { id: "bf322df2096a46f18c579d0baa36f41d", name: "Adrian" },
  { id: "59e9dc1cb20c452584788a2690c80970", name: "Alle" },
  { id: "2fe8521d896046e1af2f7a9d738cd4e5", name: "Jon" }
];

const DEFAULT_VOICE_ID = VOICES[0].id;
const MAX_CHARS = 2500;

function apiKey() {
  return (process.env.FISH_AUDIO_API_KEY || process.env.FISH_API_KEY || "").trim();
}

function isConfigured() {
  return apiKey().length > 0;
}

function modelId() {
  return (process.env.FISH_AUDIO_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
}

function baseUrl() {
  return (process.env.FISH_AUDIO_BASE_URL || "https://api.fish.audio").trim().replace(/\/+$/, "");
}

function defaultVoiceId() {
  const wanted = (process.env.FISH_AUDIO_DEFAULT_VOICE_ID || "").trim();
  return resolveVoiceId(wanted);
}

function resolveVoiceId(voiceId) {
  const trimmed = String(voiceId || "").trim();
  if (trimmed && VOICES.some((v) => v.id === trimmed)) return trimmed;
  return DEFAULT_VOICE_ID;
}

/** Clean book text and cut it to the request limit at a sentence or word boundary. */
function cleanTextForSpeech(text) {
  let clean = String(text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length > MAX_CHARS) {
    const sliced = clean.slice(0, MAX_CHARS);
    const cut = Math.max(
      sliced.lastIndexOf(". "),
      sliced.lastIndexOf("! "),
      sliced.lastIndexOf("? ")
    );
    const space = sliced.lastIndexOf(" ");
    clean = (cut > MAX_CHARS * 0.6 ? sliced.slice(0, cut + 1) : space > 0 ? sliced.slice(0, space) : sliced).trim();
  }
  return clean;
}

async function readErrorDetail(upstream) {
  const raw = await upstream.text().catch(() => "");
  try {
    const parsed = JSON.parse(raw);
    return [parsed.message, parsed.reason, parsed.status]
      .filter((part) => typeof part === "string" && part.length > 0)
      .join(" - ")
      .replace(/\s+/g, " ")
      .slice(0, 300);
  } catch (err) {
    return raw.replace(/\s+/g, " ").slice(0, 300);
  }
}

function fail(status, code, message) {
  return { ok: false, status: status, code: code, message: message };
}

/**
 * Ask Fish Audio for MP3 speech. Returns { ok: true, audio: Buffer } or
 * { ok: false, status, code, message }. No key is needed in the browser.
 */
async function synthesizeSpeech(text, voiceId) {
  const spoken = cleanTextForSpeech(text);
  if (!spoken) return fail(400, "nothing_to_speak", "There is no text to read.");

  const key = apiKey();
  if (!key) {
    return fail(503, "voice_not_configured", "Voice is not set up on the server. Add FISH_AUDIO_API_KEY.");
  }

  const resolvedVoice = resolveVoiceId(voiceId);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  let upstream;
  try {
    upstream = await fetch(baseUrl() + "/v1/tts", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        model: modelId()
      },
      body: JSON.stringify({ text: spoken, reference_id: resolvedVoice, format: "mp3" }),
      signal: controller.signal
    });
  } catch (err) {
    console.error("[tts] Fish Audio request failed:", err && err.message);
    return fail(503, "voice_unreachable", "Could not reach Fish Audio. Try again.");
  } finally {
    clearTimeout(timer);
  }

  if (!upstream.ok) {
    const detail = await readErrorDetail(upstream);
    console.error("[tts] Fish Audio error " + upstream.status + ": " + detail);
    if (upstream.status === 401 || upstream.status === 403) {
      return fail(503, "voice_auth_error", "Fish Audio rejected the API key. Check FISH_AUDIO_API_KEY.");
    }
    if (upstream.status === 402) {
      return fail(503, "voice_no_credits", "Fish Audio has no credit for this request. Use the s3-pro-free model.");
    }
    if (upstream.status === 429) {
      return fail(503, "voice_rate_limited", "Fish Audio rate limit reached. Wait a moment and try again.");
    }
    if (upstream.status === 400 || upstream.status === 404 || upstream.status === 422) {
      return fail(400, "voice_bad_request", "Fish Audio could not speak this text. Try again or pick another voice.");
    }
    return fail(503, "voice_upstream_error", "Fish Audio could not read this text. Try again.");
  }

  const audio = Buffer.from(await upstream.arrayBuffer());
  if (!audio.length) return fail(503, "voice_empty", "Fish Audio returned empty audio.");
  return { ok: true, audio: audio, contentType: "audio/mpeg", voiceId: resolvedVoice };
}

module.exports = {
  VOICES: VOICES,
  DEFAULT_MODEL: DEFAULT_MODEL,
  DEFAULT_VOICE_ID: DEFAULT_VOICE_ID,
  MAX_CHARS: MAX_CHARS,
  isConfigured: isConfigured,
  modelId: modelId,
  defaultVoiceId: defaultVoiceId,
  resolveVoiceId: resolveVoiceId,
  cleanTextForSpeech: cleanTextForSpeech,
  synthesizeSpeech: synthesizeSpeech
};
