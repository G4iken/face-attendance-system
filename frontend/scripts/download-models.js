import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const modelsDir = path.resolve(__dirname, '../public/models');

const baseUrls = [
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights'
];

const files = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1',
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2'
];

fs.mkdirSync(modelsDir, { recursive: true });

function download(url, destination) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destination);
    https
      .get(url, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          file.close();
          fs.unlink(destination, () => {});
          download(response.headers.location, destination).then(resolve).catch(reject);
          return;
        }

        if (response.statusCode !== 200) {
          file.close();
          fs.unlink(destination, () => {});
          reject(new Error(`HTTP ${response.statusCode} for ${url}`));
          return;
        }

        response.pipe(file);
        file.on('finish', () => {
          file.close(resolve);
        });
      })
      .on('error', (error) => {
        file.close();
        fs.unlink(destination, () => {});
        reject(error);
      });
  });
}

async function downloadWithFallback(file) {
  const destination = path.join(modelsDir, file);

  if (fs.existsSync(destination) && fs.statSync(destination).size > 0) {
    console.log(`Already exists: ${file}`);
    return;
  }

  let lastError = null;

  for (const baseUrl of baseUrls) {
    try {
      const url = `${baseUrl}/${file}`;
      console.log(`Downloading ${file}`);
      await download(url, destination);
      console.log(`Saved ${file}`);
      return;
    } catch (error) {
      lastError = error;
      console.warn(`Failed from source: ${error.message}`);
    }
  }

  throw new Error(`Could not download ${file}: ${lastError?.message || 'Unknown error'}`);
}

try {
  for (const file of files) {
    await downloadWithFallback(file);
  }
  console.log('\nFace-api.js models are ready in frontend/public/models');
} catch (error) {
  console.error('\nModel download failed. The app can still use the online CDN fallback while you are connected to the internet.');
  console.error(error.message);
  process.exitCode = 1;
}
