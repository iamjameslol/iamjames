/* Text-to-speech helper. Shared by the local Express server and the Vercel function.
   Deepgram Aura-2 is the default (fast, about 1 second per paragraph).
   Fish Audio is still supported as an option through FISH_AUDIO_API_KEY. */
"use strict";

/** Deepgram Aura-2 voices. The model name is the voice id. Only these two are allowed. */
const DEEPGRAM_VOICES = [
  { id: "aura-2-thalia-en", name: "Thalia (Female)" },
  { id: "aura-2-arcas-en", name: "Arcas (Male)" }
];
const DEEPGRAM_DEFAULT_VOICE = DEEPGRAM_VOICES[0].id;
const DEEPGRAM_MAX_CHARS = 2000;

/** Fish Audio free TTS model. Unknown model names fall back to paid s3-pro, so keep the exact spelling. */
const DEFAULT_MODEL = "s3-pro-free";

/** Voices checked against Fish Audio's public voice catalog. */
const FISH_VOICES = [
  { id: "933563129e564b19a115bedd57b7406a", name: "Sarah" },
  { id: "b347db033a6549378b48d00acb0d06cd", name: "Selene" },
  { id: "e3cd384158934cc9a01029cd7d278634", name: "Laura" },
  { id: "9a9cf47702da476aa4629e2506d4a857", name: "Hannah" },
  { id: "536d3a5e000945adb7038665781a4aca", name: "Ethan" },
  { id: "bf322df2096a46f18c579d0baa36f41d", name: "Adrian" },
  { id: "59e9dc1cb20c452584788a2690c80970", name: "Alle" },
  { id: "2fe8521d896046e1af2f7a9d738cd4e5", name: "Jon" }
];
const FISH_DEFAULT_VOICE = FISH_VOICES[0].id;
const FISH_MAX_CHARS = 2500;

function deepgramKey() {
  return (process.env.DEEPGRAM_API_KEY || "").trim();
}

function apiKey() {
  return (process.env.FISH_AUDIO_API_KEY || process.env.FISH_API_KEY || "").trim();
}

/** Which service answers: DEEPGRAM_API_KEY → Deepgram, else FISH_AUDIO_API_KEY → Fish, else Deepgram (not set up). */
function provider() {
  const wanted = (process.env.TTS_PROVIDER || "").trim().toLowerCase();
  if (wanted === "fish") return "fish";
  if (wanted === "deepgram") return "deepgram";
  if (deepgramKey()) return "deepgram";
  if (apiKey()) return "fish";
  return "deepgram";
}

function isConfigured() {
  return provider() === "deepgram" ? deepgramKey().length > 0 : apiKey().length > 0;
}

function voices() {
  return provider() === "deepgram" ? DEEPGRAM_VOICES : FISH_VOICES;
}

function modelId() {
  if (provider() === "deepgram") {
    return (process.env.DEEPGRAM_MODEL || DEEPGRAM_DEFAULT_VOICE).trim() || DEEPGRAM_DEFAULT_VOICE;
  }
  return (process.env.FISH_AUDIO_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
}

function baseUrl() {
  if (provider() === "deepgram") {
    return (process.env.DEEPGRAM_BASE_URL || "https://api.deepgram.com").trim().replace(/\/+$/, "");
  }
  return (process.env.FISH_AUDIO_BASE_URL || "https://api.fish.audio").trim().replace(/\/+$/, "");
}

function defaultVoiceId() {
  const wanted = (process.env.DEEPGRAM_DEFAULT_VOICE || process.env.FISH_AUDIO_DEFAULT_VOICE_ID || process.env.DEEPGRAM_MODEL || "").trim();
  return resolveVoiceId(wanted);
}

function resolveVoiceId(voiceId) {
  const list = voices();
  const trimmed = String(voiceId || "").trim();
  if (trimmed && list.some((v) => v.id === trimmed)) return trimmed;
  return list[0].id;
}

/** Clean book text and cut it to the request limit at a sentence or word boundary. */
function cleanTextForSpeech(text, maxChars) {
  const limit = maxChars || (provider() === "deepgram" ? DEEPGRAM_MAX_CHARS : FISH_MAX_CHARS);
  let clean = String(text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length > limit) {
    const sliced = clean.slice(0, limit);
    const cut = Math.max(
      sliced.lastIndexOf(". "),
      sliced.lastIndexOf("! "),
      sliced.lastIndexOf("? ")
    );
    const space = sliced.lastIndexOf(" ");
    clean = (cut > limit * 0.6 ? sliced.slice(0, cut + 1) : space > 0 ? sliced.slice(0, space) : sliced).trim();
  }
  return clean;
}

async function readErrorDetail(upstream) {
  const raw = await upstream.text().catch(() => "");
  try {
    const parsed = JSON.parse(raw);
    const parts = [parsed.message, parsed.reason, parsed.status, parsed.err_msg, parsed.err_code];
    if (parsed.error && typeof parsed.error === "object") parts.push(parsed.error.message, parsed.error.code);
    else if (typeof parsed.error === "string") parts.push(parsed.error);
    return parts
      .filter((part) => (typeof part === "string" || typeof part === "number") && String(part).length > 0)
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

/** Map an HTTP error from the voice service to a clear message. */
function upstreamError(name, status, detail) {
  console.error("[tts] " + name + " error " + status + ": " + detail);
  if (status === 401 || status === 403) {
    return fail(503, "voice_auth_error", name + " rejected the API key. Check the key in the server settings.");
  }
  if (status === 402 || status === 4020) {
    return fail(503, "voice_no_credits", name + " has no credit for this request.");
  }
  if (status === 429) {
    return fail(503, "voice_rate_limited", name + " rate limit reached. Wait a moment and try again.");
  }
  if (status === 400 || status === 404 || status === 413 || status === 422) {
    return fail(400, "voice_bad_request", name + " could not speak this text. Try again or pick another voice.");
  }
  return fail(503, "voice_upstream_error", name + " could not read this text. Try again.");
}

/** POST to the voice service with one timeout that also covers reading the whole audio body. */
async function fetchAudio(url, options, timeoutMs, name) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(url, Object.assign({}, options, { signal: controller.signal }));
    if (!upstream.ok) {
      const detail = await readErrorDetail(upstream);
      return { ok: false, response: upstreamError(name, upstream.status, detail) };
    }
    const audio = Buffer.from(await upstream.arrayBuffer());
    if (!audio.length) return { ok: false, response: fail(503, "voice_empty", name + " returned empty audio.") };
    const type = (upstream.headers.get("content-type") || "audio/mpeg").split(";")[0].trim().toLowerCase();
    return { ok: true, audio: audio, contentType: type.indexOf("audio/") === 0 ? type : "audio/mpeg" };
  } catch (err) {
    const aborted = err && (err.name === "AbortError" || err.code === "ABORT_ERR");
    console.error("[tts] " + name + " request failed:", err && err.message);
    if (aborted) return { ok: false, response: fail(504, "voice_timeout", name + " took too long. Try again.") };
    return { ok: false, response: fail(503, "voice_unreachable", "Could not reach " + name + ". Try again.") };
  } finally {
    clearTimeout(timer);
  }
}

/** Deepgram sample rate for the WAV answer. */
const SAMPLE_RATE = 24000;

/** Volume boost per voice. Arcas is about 5 dB quieter than Thalia, so it gets 6 dB. */
const VOICE_GAIN = { "aura-2-arcas-en": 2.0 };

/** Add gain to 16-bit mono PCM and keep it from clipping. */
function amplifyPcm(pcm, gain) {
  if (!gain || gain === 1) return pcm;
  const copy = Buffer.from(pcm);
  let peak = 0;
  for (let i = 0; i + 1 < copy.length; i += 2) {
    const v = Math.abs(copy.readInt16LE(i));
    if (v > peak) peak = v;
  }
  const safe = peak > 0 ? Math.min(gain, (0.98 * 32767) / peak) : gain;
  for (let i = 0; i + 1 < copy.length; i += 2) {
    let v = Math.round(copy.readInt16LE(i) * safe);
    if (v > 32767) v = 32767;
    else if (v < -32768) v = -32768;
    copy.writeInt16LE(v, i);
  }
  return copy;
}

/** Wrap raw 16-bit mono PCM in a WAV file so any browser can play it. */
function buildWav(pcm, sampleRate) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function synthesizeDeepgram(text, voiceId) {
  const key = deepgramKey();
  if (!key) {
    return fail(503, "voice_not_configured", "Voice is not set up on the server. Add DEEPGRAM_API_KEY.");
  }
  const spoken = cleanTextForSpeech(text);
  if (!spoken) return fail(400, "nothing_to_speak", "There is no text to read.");
  const model = resolveVoiceId(voiceId);
  // Raw 16-bit mono PCM lets the server raise the volume of quiet voices.
  const url = baseUrl() + "/v1/speak?model=" + encodeURIComponent(model) +
    "&encoding=linear16&sample_rate=" + SAMPLE_RATE + "&container=none";
  const result = await fetchAudio(
    url,
    {
      method: "POST",
      headers: {
        Authorization: "Token " + key,
        "Content-Type": "application/json",
        Accept: "audio/wav"
      },
      body: JSON.stringify({ text: spoken })
    },
    45000,
    "Deepgram"
  );
  if (!result.ok) return result.response;
  const boosted = amplifyPcm(result.audio, VOICE_GAIN[model] || 1);
  return { ok: true, audio: buildWav(boosted, SAMPLE_RATE), contentType: "audio/wav", voiceId: model };
}

async function synthesizeFish(text, voiceId) {
  const spoken = cleanTextForSpeech(text);
  if (!spoken) return fail(400, "nothing_to_speak", "There is no text to read.");
  const key = apiKey();
  if (!key) {
    return fail(503, "voice_not_configured", "Voice is not set up on the server. Add FISH_AUDIO_API_KEY.");
  }
  const resolvedVoice = resolveVoiceId(voiceId);
  const result = await fetchAudio(
    baseUrl() + "/v1/tts",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        model: modelId()
      },
      body: JSON.stringify({ text: spoken, reference_id: resolvedVoice, format: "mp3" })
    },
    45000,
    "Fish Audio"
  );
  if (!result.ok) return result.response;
  return { ok: true, audio: result.audio, contentType: result.contentType, voiceId: resolvedVoice };
}

/**
 * Ask the voice service for MP3 speech. Returns { ok: true, audio: Buffer } or
 * { ok: false, status, code, message }. No key is needed in the browser.
 */
async function synthesizeSpeech(text, voiceId) {
  if (provider() === "deepgram") return synthesizeDeepgram(text, voiceId);
  return synthesizeFish(text, voiceId);
}

module.exports = {
  DEEPGRAM_VOICES: DEEPGRAM_VOICES,
  VOICES: FISH_VOICES,
  DEFAULT_MODEL: DEFAULT_MODEL,
  DEFAULT_VOICE_ID: FISH_DEFAULT_VOICE,
  MAX_CHARS: FISH_MAX_CHARS,
  provider: provider,
  isConfigured: isConfigured,
  voices: voices,
  modelId: modelId,
  defaultVoiceId: defaultVoiceId,
  resolveVoiceId: resolveVoiceId,
  cleanTextForSpeech: cleanTextForSpeech,
  synthesizeSpeech: synthesizeSpeech
};
