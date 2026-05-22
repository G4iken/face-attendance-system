import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { api } from "../services/api";

export default function AttendanceKiosk() {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("Loading face recognition models...");
  const [isScanning, setIsScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    loadModels();
  }, []);

  async function loadModels() {
    try {
      const MODEL_URL = "/models";

      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);

      setStatus("Models loaded. Click Start Camera.");
    } catch (error) {
      console.error(error);
      setStatus("Failed to load face recognition models.");
    }
  }

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setStatus("Camera started. Click Scan Face.");
    } catch (error) {
      console.error(error);
      setStatus("Camera permission denied or camera not found.");
    }
  }

  async function scanFace() {
    if (!videoRef.current || isScanning) return;

    setIsScanning(true);
    setStatus("Scanning face...");

    try {
      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setStatus("No face detected. Please face the camera.");
        setIsScanning(false);
        return;
      }

      const descriptor = Array.from(detection.descriptor);

      const response = await api.post("/attendance/recognize", {
        descriptor,
      });

      setLastResult(response.data);
      setStatus(response.data.message || "Attendance recorded successfully.");
    } catch (error) {
      console.error(error);
      setStatus(
        error.response?.data?.message ||
          "Unknown face or attendance failed."
      );
    }

    setIsScanning(false);
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-lg overflow-hidden">
        <div className="bg-slate-950 text-white p-8 text-center">
          <h1 className="text-4xl font-bold">FaceAttend Kiosk</h1>
          <p className="mt-2 text-slate-300">
            Time In and Time Out using face recognition
          </p>
        </div>

        <div className="p-8 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="bg-black rounded-2xl overflow-hidden aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-5 flex gap-3">
              <button
                onClick={startCamera}
                className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-slate-800"
              >
                Start Camera
              </button>

              <button
                onClick={scanFace}
                disabled={isScanning}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {isScanning ? "Scanning..." : "Scan Face"}
              </button>
            </div>
          </div>

          <div>
            <div className="bg-slate-50 border rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-3">Scanner Status</h2>
              <p className="text-slate-700">{status}</p>

              {lastResult && (
                <div className="mt-6 bg-white rounded-xl border p-4">
                  <p className="font-semibold text-slate-900">
                    {lastResult.employee?.first_name}{" "}
                    {lastResult.employee?.last_name}
                  </p>
                  <p className="text-sm text-slate-500">
                    Type: {lastResult.type}
                  </p>
                  <p className="text-sm text-slate-500">
                    Time: {lastResult.time}
                  </p>
                  <p className="text-sm text-slate-500">
                    Status: {lastResult.status}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 text-sm text-slate-500 text-center">
              This page is only for attendance scanning. Admin pages are not
              accessible here.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}