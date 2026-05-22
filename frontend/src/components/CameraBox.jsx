import React from "react";
import { useEffect, useRef, useState } from 'react';
import { getFaceDescriptor, loadFaceModels, startCamera, stopCamera } from '../services/faceService';

export default function CameraBox({ onDescriptor, buttonText = 'Capture Face' }) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('Loading face models...');

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        await loadFaceModels();
        if (!mounted) return;
        await startCamera(videoRef.current);
        setReady(true);
        setMessage('Camera ready. Look directly at the camera.');
      } catch (err) {
        setMessage(err.message || 'Camera/model loading failed');
      }
    }

    init();

    return () => {
      mounted = false;
      stopCamera(videoRef.current);
    };
  }, []);

  async function capture() {
    try {
      setMessage('Detecting face...');
      const descriptor = await getFaceDescriptor(videoRef.current);
      await onDescriptor(descriptor);
      setMessage('Face captured successfully.');
    } catch (err) {
      setMessage(err.message || 'Face capture failed');
    }
  }

  return (
    <div>
      <div className="rounded-2xl overflow-hidden bg-black aspect-video">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
      </div>
      <p className="my-3 text-sm text-slate-600">{message}</p>
      <button disabled={!ready} onClick={capture} className="btn-primary">
        {buttonText}
      </button>
    </div>
  );
}
