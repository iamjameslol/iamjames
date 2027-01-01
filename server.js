const express = require('express');
const path = require('path');
const ttsHandler = require('./api/tts');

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
  console.log(`✨ No build process - Pure HTML, CSS & JavaScript!\n`);
});
