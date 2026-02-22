import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

/* ─────────────────────────────────────────────────────────────
   ANIMATION STYLES
───────────────────────────────────────────────────────────── */
const STYLES = `
@keyframes us-fade-in {
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes us-slide-left {
  from { opacity: 0; transform: translateX(-40px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes us-slide-right {
  from { opacity: 0; transform: translateX(40px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes us-pop-in {
  0%   { opacity: 0; transform: scale(0.7); }
  70%  { transform: scale(1.05); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes us-result-reveal {
  from { opacity: 0; transform: translateY(16px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes us-shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}
@keyframes us-pulse-border {
  0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.5); }
  50%      { box-shadow: 0 0 0 8px rgba(34,197,94,0); }
}
@keyframes us-bounce-in {
  0%   { opacity: 0; transform: scale(0.3) rotate(-10deg); }
  50%  { transform: scale(1.1) rotate(3deg); }
  70%  { transform: scale(0.95) rotate(-1deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes us-spin {
  to { transform: rotate(360deg); }
}
@keyframes us-float {
  0%,100% { transform: translateY(0px); }
  50%      { transform: translateY(-8px); }
}
@keyframes us-gradient-bg {
  0%,100% { background-position: 0% 50%; }
  50%      { background-position: 100% 50%; }
}
@keyframes us-list-item {
  from { opacity: 0; transform: translateX(-12px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes us-toast-in {
  0%   { opacity: 0; transform: translateY(16px) scale(0.92); }
  60%  { transform: translateY(-3px) scale(1.02); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

/* Base states - hidden before animation */
.us-page-in,
.us-header-in,
.us-card-left,
.us-card-right,
.us-btn-in {
  opacity: 0;
  transition: none;
}

/* Visible state with animations */
.us-page-in.us-visible    { animation: us-fade-in 0.7s cubic-bezier(0.22,1,0.36,1) both; }
.us-header-in.us-visible  { animation: us-fade-in 0.8s cubic-bezier(0.22,1,0.36,1) 0.1s both; }
.us-card-left.us-visible  { animation: us-slide-left 0.7s cubic-bezier(0.22,1,0.36,1) 0.2s both; }
.us-card-right.us-visible { animation: us-slide-right 0.7s cubic-bezier(0.22,1,0.36,1) 0.35s both; }
.us-btn-in.us-visible     { animation: us-fade-in 0.6s cubic-bezier(0.22,1,0.36,1) 0.5s both; }

/* Reset animation on hide */
.us-page-in.us-hidden,
.us-header-in.us-hidden,
.us-card-left.us-hidden,
.us-card-right.us-hidden,
.us-btn-in.us-hidden {
  opacity: 0;
  animation: none;
}

.us-result-box    { animation: us-result-reveal 0.5s cubic-bezier(0.22,1,0.36,1) both; }
.us-disease-box   { animation: us-result-reveal 0.45s cubic-bezier(0.22,1,0.36,1) 0.05s both; }
.us-treatment-box { animation: us-result-reveal 0.45s cubic-bezier(0.22,1,0.36,1) 0.15s both; }
.us-prevention-box{ animation: us-result-reveal 0.45s cubic-bezier(0.22,1,0.36,1) 0.25s both; }

.us-preview-img { animation: us-pop-in 0.5s cubic-bezier(0.34,1.56,0.64,1) both; }
.us-icon-float  { animation: us-float 3s ease-in-out infinite; }

.us-card {
  transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease;
}
.us-card:hover {
  transform: translateY(-5px) scale(1.005);
  box-shadow: 0 24px 60px rgba(0,0,0,0.13) !important;
}

.us-btn-primary {
  transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease, filter 0.18s ease;
  position: relative; overflow: hidden;
}
.us-btn-primary::after {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.25), transparent);
  opacity: 0; transition: opacity 0.2s;
}
.us-btn-primary:not(:disabled):hover::after { opacity: 1; }
.us-btn-primary:not(:disabled):hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.22);
  filter: brightness(1.08);
}
.us-btn-primary:not(:disabled):active { transform: scale(0.97); }
.us-btn-primary:disabled {
  opacity: 0.5; cursor: not-allowed;
  transform: none; box-shadow: none; filter: none;
}

/* ── Lock overlay on cards ── */
.us-locked-overlay {
  position: absolute; inset: 0;
  background: rgba(255,255,255,0.6);
  backdrop-filter: blur(3px);
  border-radius: 1rem;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 12px; z-index: 10;
}

.us-upload-zone {
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
}
.us-upload-zone:hover {
  border-color: #22c55e;
  background: rgba(34,197,94,0.04);
  transform: scale(1.01);
}

.us-label-btn {
  transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease, filter 0.18s;
  cursor: pointer;
}
.us-label-btn:not(.us-label-disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(59,130,246,0.4);
  filter: brightness(1.08);
}
.us-label-btn:not(.us-label-disabled):active { transform: scale(0.97); }
.us-label-disabled {
  opacity: 0.55; cursor: not-allowed; pointer-events: none;
}

.us-remove-btn {
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.us-remove-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 16px rgba(239,68,68,0.5);
}

.us-list-item {
  animation: us-list-item 0.4s cubic-bezier(0.22,1,0.36,1) both;
}

.us-spinner {
  width: 20px; height: 20px; border-radius: 50%;
  border: 2.5px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  animation: us-spin 0.7s linear infinite;
  display: inline-block;
}

.us-animated-bg {
  background: linear-gradient(270deg, #f0fdf4, #eff6ff, #f0fdf4, #fafffe);
  background-size: 300% 300%;
  animation: us-gradient-bg 8s ease infinite;
}

.us-pulse-card {
  animation: us-pulse-border 2.5s ease infinite;
}

.us-shimmer-title {
  background: linear-gradient(110deg, #166534 30%, #15803d 48%, #166534 60%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: us-shimmer 3s linear infinite;
}

.us-auth-toast {
  animation: us-toast-in 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
}
`;

const UploadSection = () => {
  const navigate = useNavigate();

  // ── NEW: Auth check ──────────────────────────────────────────
  const { isAuthenticated } = useAuth();
  const [showToast, setShowToast] = useState(false);

  const handleLockedAction = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };
  // ────────────────────────────────────────────────────────────

  const headerTitle        = "🍃 Plant Disease Detection";
  const headerSubtitle     = "Point your camera at a leaf to detect diseases in real-time";
  const uploadTitle        = "📹 Live Camera Detection";
  const removeText         = "✕ Stop Camera";
  const noImageText        = "📷 Camera Not Started";
  const chooseImageText    = "📷 Start Camera";
  const analyzingText      = ("🔍 Detecting...");
  const detectText         = "📹 Start Live Detection";
  const resultsTitle       = "📊 Detection Results";
  const causeLabel         = "Cause:";
  const symptomsLabel      = "Symptoms:";
  const stageLabel         = "Stage:";
  const treatmentTitle     = "💊 Treatment";
  const moreInfoText       = "🤖 See more info";
  const preventionTitle    = "🛡️ Prevention";
  const uploadToSeeText    = "Start camera to see real-time results 🔍";
  const recommendedCropsText = "See Recommended Crops";
  const alertSelectImage   = "⚠️ Cannot access camera!";
  const alertServerFail    = "❌ Failed to connect to server!";

  const [cameraActive, setCameraActive]   = useState(false);
  const [loading, setLoading]             = useState(false);
  const [result, setResult]               = useState(null);
  const [detectionInterval, setDetectionInterval] = useState<NodeJS.Timeout | null>(null);

  // Refs for camera and canvas
  const videoRef        = useRef<HTMLVideoElement>(null);
  const canvasRef       = useRef<HTMLCanvasElement>(null);
  const streamRef       = useRef<MediaStream | null>(null);

  // Refs for scroll animation
  const headerRef   = useRef(null);
  const cardLeftRef = useRef(null);
  const cardRightRef= useRef(null);
  const btnRef      = useRef(null);

  // Intersection Observer — triggers EVERY TIME (unchanged)
  useEffect(() => {
    const observerOptions = { threshold: 0.2, rootMargin: '0px' };

    const observerCallback = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('us-hidden');
          entry.target.classList.add('us-visible');
          void entry.target.offsetWidth;
        } else {
          entry.target.classList.remove('us-visible');
          entry.target.classList.add('us-hidden');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const elements = [headerRef.current, cardLeftRef.current, cardRightRef.current, btnRef.current];
    elements.forEach(el => { if (el) observer.observe(el); });
    return () => { elements.forEach(el => { if (el) observer.unobserve(el); }); };
  }, []);

  // ── Camera Management ──────────────────────────────────────────
  const startCamera = async () => {
    if (!isAuthenticated) { handleLockedAction(); return; }

    try {
      console.log("🎥 Requesting BACK camera (environment)...");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: { ideal: "environment" },  // Back camera
          width: { ideal: 640 }, 
          height: { ideal: 480 }
        },
        audio: false
      });
      
      console.log("✅ Stream received:", stream);
      const videoTrack = stream.getVideoTracks()[0];
      console.log("🎬 Video track settings:", videoTrack?.getSettings());
      
      streamRef.current = stream;
      console.log("✅ Stream saved to streamRef");
      
      // IMPORTANT: Set camera active - useEffect will handle attachment AND detection!
      setCameraActive(true);
      console.log("✅ cameraActive set to true - detection will start via useEffect");
      
      setResult(null);
    } catch (error) {
      console.error("❌ Camera Error:", error);
      if (error.name === "NotAllowedError") {
        alert("⚠️ Camera permission denied! Please allow camera access in browser settings.");
      } else if (error.name === "NotFoundError") {
        alert("⚠️ No camera found! Check if camera is connected.");
      } else {
        alert(alertSelectImage);
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);

    if (detectionInterval) {
      clearInterval(detectionInterval);
      setDetectionInterval(null);
    }
  };

  const startDetection = () => {
    if (detectionInterval) clearInterval(detectionInterval);

    let frameCount = 0;
    const CONFIDENCE_THRESHOLD = 85; // Require 85% confidence for disease detection

    const interval = setInterval(() => {
      if (!videoRef.current || !canvasRef.current || !cameraActive) {
        console.log("⚠️ Missing refs:", { video: !!videoRef.current, canvas: !!canvasRef.current, active: cameraActive });
        return;
      }

      try {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          console.error("❌ No canvas context!");
          return;
        }

        const video = videoRef.current;
        const videoWidth = video.videoWidth || video.offsetWidth;
        const videoHeight = video.videoHeight || video.offsetHeight;

        if (!videoWidth || !videoHeight) {
          console.error("❌ Video dimensions invalid:", { videoWidth, videoHeight });
          return;
        }

        // Draw video frame to canvas
        canvas.width = videoWidth;
        canvas.height = videoHeight;
        ctx.drawImage(video, 0, 0);

        frameCount++;
        console.log(`📸 Frame #${frameCount} captured (${videoWidth}x${videoHeight})`);

        // Convert canvas to blob and send to backend
        canvas.toBlob((blob) => {
          if (!blob) {
            console.error("❌ Blob conversion failed");
            return;
          }

          const blobSize = blob.size;
          console.log(`📤 Blob created: ${blobSize} bytes, sending to backend...`);
          setLoading(true);

          const formData = new FormData();
          formData.append("file", blob, "frame.jpg");

          console.log("📡 Initiating fetch to http://127.0.0.1:5000/predict");

          fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            body: formData,
            mode: "cors"
          })
            .then((response) => {
              console.log(`📬 Response received with status: ${response.status}`);
              if (!response.ok) {
                console.error(`❌ Backend error: ${response.status} ${response.statusText}`);
                setLoading(false);
                return null;
              }
              return response.json();
            })
            .then((data) => {
              if (!data) return;
              console.log("✅ Backend response:", data);
              
              if (data && data.disease) {
                const confidence = data.confidence || 0;
                console.log(`🦠 Disease detected: ${data.disease} (${confidence}% confidence)`);
                
                // Only show results if confidence is high enough
                if (confidence >= CONFIDENCE_THRESHOLD) {
                  console.log(`✅ Confidence ${confidence}% >= ${CONFIDENCE_THRESHOLD}%, showing result`);
                  setResult(data);
                } else {
                  console.warn(`⚠️ Confidence ${confidence}% < ${CONFIDENCE_THRESHOLD}%, waiting for better detection...`);
                }
              } else if (data && data.error) {
                console.error("❌ Backend error:", data.error);
              }
              
              setLoading(false);
            })
            .catch((error) => {
              console.error("❌ Fetch error:", error);
              console.error("   Error type:", error.constructor.name);
              console.error("   Error message:", error.message);
              setLoading(false);
            });
        }, "image/jpeg", 0.85);
      } catch (error) {
        console.error("❌ Frame capture error:", error);
      }
    }, 2000); // 2 seconds between frames

    console.log("✅ Detection interval started with 60% confidence threshold");
    setDetectionInterval(interval);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // ── Attach stream to video element when camera activates ──
  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      console.log("📹 NOW Attaching stream to video element...");
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.volume = 0; // Mute karo
      
      // Play with error handling
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log("✅ Video NOW playing!");
          })
          .catch(err => {
            console.error("❌ Play NOW failed:", err);
          });
      }
    }
  }, [cameraActive]);

  // ── Start detection when camera is active ──
  useEffect(() => {
    if (cameraActive) {
      console.log("🎬 Camera is active, starting detection...");
      startDetection();
    }
  }, [cameraActive]);
  // ────────────────────────────────────────────────────────────

  const handleImageChange = (e) => {
    if (!isAuthenticated) { handleLockedAction(); return; }
    // Camera takes priority now
  };

  const handleSubmit = async () => {
    // This is now handled by startCamera/startDetection
  };

  const handleNavigate = (path: string) => {
    if (!isAuthenticated) { handleLockedAction(); return; }
    navigate(path);
  };

  return (
    <>
      <style>{STYLES}</style>

      {/* ── Auth Toast ── */}
      {showToast && (
        <div
          className="us-auth-toast fixed bottom-8 left-1/2 z-50 -translate-x-1/2 flex items-center gap-3 px-5 py-3 rounded-2xl border border-white/20 backdrop-blur-xl shadow-2xl"
          style={{ background: "rgba(15,30,15,0.88)" }}
        >
          <span style={{ fontSize: 20 }}>🔒</span>
          <p className="text-white/90 text-sm font-medium">
            Please{" "}
            <button onClick={() => navigate("/login")} className="text-green-400 font-bold underline underline-offset-2 hover:text-green-300 transition-colors">
              Login
            </button>
            {" "}or{" "}
            <button onClick={() => navigate("/signup")} className="text-green-400 font-bold underline underline-offset-2 hover:text-green-300 transition-colors">
              Sign Up
            </button>
            {" "}to use this feature
          </p>
        </div>
      )}

      <div id="upload-section" className="us-animated-bg min-h-screen p-4">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div ref={headerRef} className="us-header-in text-center mb-8 pt-8">
            <span className="us-icon-float text-5xl block mb-3">🍃</span>
            <h1 className="us-shimmer-title text-4xl font-bold mb-2">
              Plant Disease Detection
            </h1>
            <p className="text-gray-600">{headerSubtitle}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">

            {/* ── Upload Card ── */}
            <div ref={cardLeftRef} className="us-card us-card-left relative bg-white p-6 rounded-2xl shadow-xl border-2 border-green-200">

              {/* Lock overlay when not authenticated */}
              {!isAuthenticated && (
                <div className="us-locked-overlay">
                  <span style={{ fontSize: 36 }}>🔒</span>
                  <p className="text-gray-700 font-semibold text-sm text-center px-4">Login required to use this feature</p>
                  <div className="flex gap-2">
                    <button onClick={() => navigate("/login")} className="px-4 py-2 bg-primary text-white text-sm rounded-lg font-semibold hover:opacity-90 transition">Login</button>
                    <button onClick={() => navigate("/signup")} className="px-4 py-2 border border-primary text-primary text-sm rounded-lg font-semibold hover:bg-primary/5 transition">Sign Up</button>
                  </div>
                </div>
              )}

              <h2 className="text-xl font-bold mb-4">{uploadTitle}</h2>

              {/* Camera Feed */}
              <div className="mb-4">
                {cameraActive ? (
                  <div className="relative w-full">
                    <video
                      ref={videoRef}
                      autoPlay={true}
                      muted={true}
                      playsInline={true}
                      controls={false}
                      className="w-full h-64 object-cover rounded-lg border-2 border-green-400"
                      style={{ 
                        display: "block",
                        backgroundColor: "#000",
                        aspectRatio: "16/9"
                      }}
                    />
                    <div className="absolute top-2 right-2 flex items-center gap-2 bg-green-600 text-white px-3 py-1 rounded-full text-sm">
                      <span className="inline-block w-2 h-2 bg-white rounded-full animate-pulse"></span>
                      LIVE
                    </div>
                    <button
                      onClick={stopCamera}
                      className="us-remove-btn absolute bottom-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600 transition"
                    >
                      {removeText}
                    </button>
                  </div>
                ) : (
                  <div className="us-upload-zone h-64 border-dashed border-2 border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 text-gray-400">
                    <span className="text-4xl">📹</span>
                    <span>{noImageText}</span>
                  </div>
                )}
              </div>

              {/* Hidden canvas for frame capture */}
              <canvas ref={canvasRef} style={{ display: "none" }} />

              {/* Start/Stop Camera */}
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  disabled={!isAuthenticated}
                  className={`us-label-btn block w-full text-center bg-blue-500 text-white py-2 rounded-lg font-semibold transition ${
                    !isAuthenticated ? "us-label-disabled" : "hover:bg-blue-600"
                  }`}
                >
                  {chooseImageText} {!isAuthenticated && "🔒"}
                </button>
              ) : (
                <button
                  disabled={true}
                  className="us-btn-primary w-full py-3 bg-green-600 text-white rounded-lg font-semibold flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><span className="us-spinner" /><span>{analyzingText}</span></>
                  ) : (
                    <>✅ Detecting in Real-Time</>
                  )}
                </button>
              )}
            </div>

            {/* ── Result Card ── */}
            <div ref={cardRightRef} className="us-card us-card-right bg-white p-6 rounded-2xl shadow-xl border-2 border-blue-200">
              <h2 className="text-xl font-bold mb-4">{resultsTitle}</h2>

              {result ? (
                <div className="us-result-box space-y-4">
                  <div className="us-disease-box bg-red-50 p-4 rounded-lg border border-red-200">
                    <h3 className="font-bold text-red-800">🦠 {result.disease}</h3>

                    {result.stage && (
                    <p className="text-purple-700 font-semibold">
                    🌿 {stageLabel} {result.stage} ({result.stage_confidence}%)
                    </p>
                    )}
                    <p><b>{causeLabel}</b> {result.cause}</p>
                    <p><b>{symptomsLabel}</b> {result.symptoms}</p>
                  </div>
                  <div className="us-treatment-box bg-green-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-bold">{treatmentTitle}</h4>
                    <ul>
                      {result.treatment?.map((t, i) => (
                        <li key={i} className="us-list-item" style={{ animationDelay: `${0.05 * i}s` }}>• {t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="us-prevention-box bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-bold">{preventionTitle}</h4>
                    <ul>
                      {result.prevention?.map((p, i) => (
                        <li key={i} className="us-list-item" style={{ animationDelay: `${0.05 * i}s` }}>• {p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                  <span className="us-icon-float text-5xl mb-3">🔍</span>
                  <p className="text-center">{uploadToSeeText}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UploadSection;