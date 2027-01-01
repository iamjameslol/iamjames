const express = require('express');
const fs = require('fs');
const path = require('path');

// Load local settings from .env (for example FISH_AUDIO_API_KEY) before anything reads them.
// Real environment variables (like Vercel project settings) win over the file.
function loadEnvFile() {
  const file = path.join(__dirname, '.env');
  if (!fs.existsSync(file)) return;
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq = trimmed.indexOf('=');
    if (eq < 1) return;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  });
}
loadEnvFile();

const ttsHandler = require('./api/tts');
const tts = require('./tts-core');

const app = express();
const PORT = process.env.PORT || 8000;

// JSON body for the read-aloud route
app.use(express.json({ limit: '100kb' }));

// Read-aloud proxy for the EPUB reader (Fish Audio key stays on the server)
app.get('/api/tts', (req, res) => {
  ttsHandler(req, res).catch((err) => {
    console.error('[tts] route failed:', err);
    res.status(500).json({ error: { code: 'server_error', message: 'Read aloud failed on the server.' } });
  });
});
app.post('/api/tts', (req, res) => {
  ttsHandler(req, res).catch((err) => {
    console.error('[tts] route failed:', err);
    res.status(500).json({ error: { code: 'server_error', message: 'Read aloud failed on the server.' } });
  });
});

// Serve static files from the root directory
app.use(express.static(path.join(__dirname)));

// Also serve public folder at root (like Vite does)
app.use(express.static(path.join(__dirname, 'public')));

// Serve all routes with index.html (for SPA-like behavior)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}/`);
  console.log(`📁 Serving static files from: ${__dirname}`);
  console.log(`📁 Public assets available at: /thumbnails/, /videos/`);
  console.log(`💡 Test URLs:`);
  console.log(`   - http://localhost:${PORT}/thumbnails/post.jpg`);
  console.log(`   - http://localhost:${PORT}/videos/post.mp4`);
  console.log(`💡 Open the URL in your browser to view your portfolio`);
  console.log(`✨ No build process - Pure HTML, CSS & JavaScript!`);
  console.log(
    tts.isConfigured()
      ? '🔊 Read aloud: ' + tts.provider() + ' key found. The reader can speak.'
      : '🔇 Read aloud: no voice key. Paste DEEPGRAM_API_KEY (or FISH_AUDIO_API_KEY) in the .env file to turn it on.\n'
  );
});
