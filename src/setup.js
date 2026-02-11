const path = require('path');
const fs = require('fs');
const YTDlpWrap = require('yt-dlp-wrap').default;

const BIN_DIR = path.join(__dirname, '..', 'bin');
const YTDLP_PATH = path.join(BIN_DIR, 'yt-dlp');

async function setup() {
  if (!fs.existsSync(BIN_DIR)) {
    fs.mkdirSync(BIN_DIR, { recursive: true });
  }

  console.log('Downloading yt-dlp binary...');
  await YTDlpWrap.downloadFromGithub(YTDLP_PATH);
  console.log(`yt-dlp downloaded to ${YTDLP_PATH}`);
}

setup().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
