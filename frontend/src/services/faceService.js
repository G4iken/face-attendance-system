import * as faceapi from 'face-api.js';

let loaded = false;

const MODEL_SOURCES = [
  '/models',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights'
];

export async function loadFaceModels() {
  if (loaded) return;

  let lastError = null;

  for (const MODEL_URL of MODEL_SOURCES) {
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);

      loaded = true;
      console.info(`Face models loaded from ${MODEL_URL}`);
      return;
    } catch (error) {
      lastError = error;
      console.warn(`Could not load face models from ${MODEL_URL}`, error);
    }
  }

  throw new Error(
    `Face recognition models failed to load. Check your internet connection or run npm run download-models inside frontend. ${lastError?.message || ''}`
  );
}

export async function startCamera(videoEl) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Camera is not supported in this browser. Use Chrome or Edge.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      width: { ideal: 640 },
      height: { ideal: 480 },
      facingMode: 'user'
    },
    audio: false
  });

  videoEl.srcObject = stream;
  return stream;
}

export function stopCamera(videoEl) {
  const stream = videoEl?.srcObject;
  if (stream) stream.getTracks().forEach((track) => track.stop());
}

export async function getFaceDescriptor(videoEl) {
  const detection = await faceapi
    .detectSingleFace(
      videoEl,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 })
    )
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    throw new Error('No face detected. Please face the camera clearly with good lighting.');
  }

  return Array.from(detection.descriptor);
}
