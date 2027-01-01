/* Read-aloud proxy for the EPUB reader. Runs as a Vercel function and inside the local Express server. */
"use strict";

const tts = require("../tts-core");

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    res.status(200).json({
      configured: tts.isConfigured(),
      provider: tts.provider(),
      model: tts.modelId(),
      voices: tts.voices(),
      defaultVoiceId: tts.defaultVoiceId()
    });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: { code: "method_not_allowed", message: "Use POST with JSON body { text, voiceId }." } });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (err) {
      body = null;
    }
  }
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: { code: "bad_body", message: "Send a JSON body with a text field." } });
    return;
  }

  const result = await tts.synthesizeSpeech(body.text, body.voiceId);
  if (!result.ok) {
    res.status(result.status).json({ error: { code: result.code, message: result.message } });
    return;
  }

  res.setHeader("Content-Type", result.contentType);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Voice-Id", result.voiceId);
  res.status(200).send(result.audio);
};
