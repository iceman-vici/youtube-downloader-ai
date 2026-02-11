const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const YTDlpWrap = require('yt-dlp-wrap').default;

const BIN_PATH = path.join(__dirname, '..', 'bin', 'yt-dlp');
const FILES_DIR = path.join(__dirname, '..', 'files');

function ensureFilesDir() {
  if (!fs.existsSync(FILES_DIR)) {
    fs.mkdirSync(FILES_DIR, { recursive: true });
  }
}

async function downloadVideo(url) {
  ensureFilesDir();

  const ytDlp = new YTDlpWrap(BIN_PATH);
  const id = uuidv4();
  const filePath = path.join(FILES_DIR, `${id}.mp4`);

  // First, get the video title
  const metadata = await ytDlp.getVideoInfo([url, '--no-playlist']);
  const title = metadata.title || 'video';
  const safeTitle = title.replace(/[^a-zA-Z0-9_\- ]/g, '').trim() || 'video';

  // Download the video
  await ytDlp.execPromise([
    url,
    '-f', 'bestvideo+bestaudio/best',
    '--merge-output-format', 'mp4',
    '--no-playlist',
    '-o', filePath,
  ]);

  return { filePath, title, safeTitle };
}

function cleanupFile(filePath) {
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error(`Failed to cleanup temp file ${filePath}:`, err.message);
    }
  });
}

module.exports = { downloadVideo, cleanupFile };
