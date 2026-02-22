import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import "./TextToVideo.css";

// const API_BASE_URL = "http://localhost:5004/api/text-to-video";

const API_BASE_URL = "http://127.0.0.1:8000";

interface VideoInfo {
  video_id: string;
  video_url: string;
  prompt?: string;
  num_frames?: number;
  fps?: number;
}

const TextToVideo3D: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [numFrames, setNumFrames] = useState(16);
  const [fps, setFps] = useState(8);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentVideo, setCurrentVideo] = useState<VideoInfo | null>(null);
  const [estimatedTime, setEstimatedTime] = useState<number | null>(null);
 


  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setIsGenerating(true);
    setError("");
    setSuccess("");
    setEstimatedTime(null);
    setCurrentVideo(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/generate-video`, {
        prompt: prompt.trim(),
        num_frames: numFrames,
        fps: fps,
      });

      if (response.data) {
        const videoData: VideoInfo = {
          ...response.data,
          prompt: prompt.trim(),
          num_frames: numFrames,
          fps: fps,
        };
        setCurrentVideo(videoData);
        setSuccess("✅ Video generated successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError("Failed to generate video");
      }
    } catch (err: any) {
      if (err.response?.status === 503) {
        const estimated = err.response.data.estimated_time;
        setEstimatedTime(estimated);
        setError(
          `🔄 Model is loading... Estimated time: ${estimated}s. Please try again in a moment.`
        );
      } else {
        setError(err.response?.data?.error || "Error generating video");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  

  const displayVideo =  currentVideo;

  return (
    <div className="ttv-root">
      {/* Background blobs */}
      <div className="ttv-bg">
        <div className="ttv-blob ttv-blob-1" />
        <div className="ttv-blob ttv-blob-2" />
        <div className="ttv-blob ttv-blob-3" />
      </div>

      <div className="ttv-content">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="ttv-header"
        >
          <h1 className="ttv-title">🎬 Text-to-Video 3D</h1>
          <p className="ttv-subtitle">
            Transform your imagination into stunning 3D videos with AI
          </p>
          <span className="ttv-badge">Powered by Wan-AI/Wan2.2-TI2V-5B</span>
        </motion.div>

        {/* Alerts */}
        <AnimatePresence>
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="ttv-alert ttv-alert-error"
            >
              {error}
            </motion.div>
          )}
          {success && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="ttv-alert ttv-alert-success"
            >
              {success}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Grid */}
        <div className="ttv-main-grid">
          {/* === LEFT: Generator Panel === */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="ttv-panel"
          >
            <h2 className="ttv-panel-title">✨ Create Your Video</h2>

            <div className="ttv-field">
              <label className="ttv-label">Describe your vision 💭</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., A futuristic city with flying cars at sunset, cyberpunk style..."
                rows={5}
                className="ttv-textarea"
              />
            </div>


            <motion.button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`ttv-btn-generate ${isGenerating ? "ttv-btn-generating" : ""}`}
              whileHover={{ scale: isGenerating ? 1 : 1.02 }}
              whileTap={{ scale: isGenerating ? 1 : 0.97 }}
            >
              {isGenerating ? (
                <>
                  <span className="ttv-spinner" />
                  Generating Video...
                </>
              ) : (
                "🎬 Generate Video"
              )}
            </motion.button>

            {estimatedTime && (
              <p className="ttv-estimated">
                ⏳ Model loading: ~{estimatedTime}s remaining
              </p>
            )}
          </motion.div>

          {/* === RIGHT: Preview Panel === */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="ttv-panel"
          >
            <h2 className="ttv-panel-title">🎥 Preview</h2>

            {displayVideo ? (
              <div className="ttv-preview-wrap">
                {/* Prompt label */}
                {displayVideo.prompt && (
                  <div className="ttv-prompt-chip">
                    <span className="ttv-prompt-label">Prompt</span>
                    <p className="ttv-prompt-text">{displayVideo.prompt}</p>
                  </div>
                )}

                {/* Video */}
                <div className="ttv-video-container">
                  <video
                    key={displayVideo.video_url}
                    // src={displayVideo.video_url}
                    src={`${API_BASE_URL}${displayVideo.video_url}`}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="ttv-video"
                  />
                </div>
              </div>
            ) : (
              <div className="ttv-preview-empty">
                {isGenerating ? (
                  <div className="ttv-generating-state">
                    <div className="ttv-pulse-ring" />
                    <p className="ttv-generating-text">Generating your video...</p>
                    <p className="ttv-generating-sub">This may take a few minutes</p>
                  </div>
                ) : (
                  <div className="ttv-empty-state">
                    <span className="ttv-empty-icon">🎬</span>
                    <p className="ttv-empty-text">Your generated video will appear here</p>
                    <p className="ttv-empty-sub">Enter a prompt and click Generate</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
                
            </div>
      </div>
    
  );
};
export default TextToVideo3D;