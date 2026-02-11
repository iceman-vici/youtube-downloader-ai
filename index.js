require('dotenv').config();

const express = require('express');
const fs = require('fs');
const { validateYouTubeUrl } = require('./src/gemini');
const { downloadVideo } = require('./src/downloader');

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/download', async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "url" field' });
  }

  // Step 1: Validate URL with Gemini
  let validation;
  try {
    validation = await validateYouTubeUrl(url);
  } catch (err) {
    console.error('Gemini validation error:', err.message);
    return res.status(502).json({ error: 'URL validation service failed' });
  }

  if (!validation.isValid) {
    return res.status(400).json({
      error: 'Invalid YouTube URL',
      reason: validation.reason,
    });
  }

  // Step 2: Download with yt-dlp
  let result;
  try {
    result = await downloadVideo(validation.cleanUrl || url);
  } catch (err) {
    console.error('Download error:', err.message);
    const status = err.message?.includes('not available') ? 404 : 500;
    return res.status(status).json({ error: 'Failed to download video', details: err.message });
  }

  // Step 3: Stream file back to client
  const { filePath, safeTitle } = result;

  if (!fs.existsSync(filePath)) {
    return res.status(500).json({ error: 'Failed to download video', details: 'Output file not found. Ensure ffmpeg is installed.' });
  }

  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.mp4"`);

  const stat = fs.statSync(filePath);
  res.setHeader('Content-Length', stat.size);

  const stream = fs.createReadStream(filePath);

  stream.pipe(res);

  stream.on('error', (err) => {
    console.error('Stream error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to stream video' });
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
