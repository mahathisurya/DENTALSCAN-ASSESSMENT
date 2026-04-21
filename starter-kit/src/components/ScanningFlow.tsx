"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { Camera, RefreshCw, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

type QualityStatus = "poor" | "moderate" | "good";

/**
 * CHALLENGE: SCAN ENHANCEMENT
 * 
 * Your goal is to improve the User Experience of the Scanning Flow.
 * 1. Implement a Visual Guidance Overlay (e.g., a circle or mouth outline) on the video feed.
 * 2. Add real-time feedback to the user (e.g., "Face not centered", "Move closer").
 * 3. Ensure the UI feels premium and responsive.
 */

export default function ScanningFlow() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();
  const [camReady, setCamReady] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [qualityStatus, setQualityStatus] = useState<QualityStatus>("moderate");
  const [isStable, setIsStable] = useState(false);
  const [scanId] = useState(`SCAN-${Date.now()}`);

  const VIEWS = [
    { label: "Front View", instruction: "Smile and look straight at the camera." },
    { label: "Left View", instruction: "Turn your head to the left." },
    { label: "Right View", instruction: "Turn your head to the right." },
    { label: "Upper Teeth", instruction: "Tilt your head back and open wide." },
    { label: "Lower Teeth", instruction: "Tilt your head down and open wide." },
  ];

  // Initialize Camera
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCamReady(true);
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    startCamera();
  }, []);

  // Simulate camera stability and quality detection
  useEffect(() => {
    if (!camReady) return;

    const checkInterval = setInterval(() => {
      const randomValue = Math.random();
      
      if (randomValue > 0.7) {
        setQualityStatus("good");
        setIsStable(true);
      } else if (randomValue > 0.4) {
        setQualityStatus("moderate");
        setIsStable(false);
      } else {
        setQualityStatus("poor");
        setIsStable(false);
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [camReady]);

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImages((prev) => [...prev, dataUrl]);
      
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);

      if (nextStep >= 5) {
        setTimeout(() => {
          router.push(`/results?scanId=${scanId}&patientId=patient-demo-123`);
        }, 2000);
      }
    }
  }, [currentStep, router, scanId]);

  return (
    <div className="flex flex-col items-center bg-black min-h-screen text-white">
      {/* Header */}
      <div className="p-4 w-full bg-zinc-900 border-b border-zinc-800 flex justify-between">
        <h1 className="font-bold text-blue-400">DentalScan AI</h1>
        <span className="text-xs text-zinc-500">Step {currentStep + 1}/5</span>
      </div>

      {/* Main Viewport */}
      <div className="relative w-full max-w-md aspect-[3/4] bg-zinc-950 overflow-hidden flex items-center justify-center">
        {currentStep < 5 ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover grayscale opacity-80" 
            />
            
            {/* Visual Guidance Circle Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {/* Mouth Guide Circle */}
              <div
                className={`relative w-64 h-80 rounded-full border-4 transition-all duration-300 ${
                  qualityStatus === "good"
                    ? "border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)]"
                    : qualityStatus === "moderate"
                    ? "border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.5)]"
                    : "border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                }`}
                style={{
                  animation: isStable ? "none" : "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                }}
              >
                {/* Center crosshair */}
                <div className="absolute top-1/2 left-1/2 w-8 h-8 -translate-x-1/2 -translate-y-1/2">
                  <div className={`absolute top-1/2 left-0 right-0 h-0.5 ${
                    qualityStatus === "good" ? "bg-green-500" : qualityStatus === "moderate" ? "bg-amber-500" : "bg-red-500"
                  }`} />
                  <div className={`absolute left-1/2 top-0 bottom-0 w-0.5 ${
                    qualityStatus === "good" ? "bg-green-500" : qualityStatus === "moderate" ? "bg-amber-500" : "bg-red-500"
                  }`} />
                </div>
              </div>

              {/* Quality Indicator Badge */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full backdrop-blur-md bg-black/60 border border-white/20">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      qualityStatus === "good"
                        ? "bg-green-500"
                        : qualityStatus === "moderate"
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                  />
                  <span className="text-xs font-medium">
                    {qualityStatus === "good" && "Perfect! Hold steady"}
                    {qualityStatus === "moderate" && "Hold steady..."}
                    {qualityStatus === "poor" && "Adjust position"}
                  </span>
                </div>
              </div>
            </div>

            {/* Instruction Overlay */}
            <div className="absolute bottom-10 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent text-center">
              <p className="text-sm font-medium">{VIEWS[currentStep].instruction}</p>
            </div>
          </>
        ) : (
          <div className="text-center p-10">
            <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold">Scan Complete</h2>
            <p className="text-zinc-400 mt-2">Uploading results...</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-10 w-full flex justify-center">
        {currentStep < 5 && (
          <button
            onClick={handleCapture}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
               <Camera className="text-black" />
            </div>
          </button>
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex gap-2 p-4 overflow-x-auto w-full">
        {VIEWS.map((v, i) => (
          <div 
            key={i} 
            className={`w-16 h-20 rounded border-2 shrink-0 ${i === currentStep ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800'}`}
          >
            {capturedImages[i] ? (
               <img src={capturedImages[i]} className="w-full h-full object-cover" />
            ) : (
               <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-700">{i+1}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
