import React, { useState } from "react";  // ← ye tha missing
import { Leaf, Cloud, Droplets, Thermometer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// 👇 apni video ka correct path do
import heroVideo from "@/assets/cropvideo3.mp4";

/* ═══════════════════════════════════════════════════════════════
   NEXT-LEVEL ANIMATION STYLES
═══════════════════════════════════════════════════════════════ */
const STYLES = `
@keyframes hs-video-in {
  0%   { opacity: 0; transform: scale(1.15); filter: brightness(0.2) saturate(0); }
  60%  { filter: brightness(0.7) saturate(0.5); }
  100% { opacity: 1; transform: scale(1);    filter: brightness(1) saturate(1); }
}
@keyframes hs-badge-drop {
  0%   { opacity: 0; transform: translateY(-32px) scale(0.7); filter: blur(6px); }
  60%  { transform: translateY(6px) scale(1.05); filter: blur(0); }
  80%  { transform: translateY(-2px) scale(0.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes hs-badge-glow {
  0%,100% { box-shadow: 0 0 0 0 rgba(134,239,172,0.6), 0 0 20px rgba(134,239,172,0.2); }
  50%      { box-shadow: 0 0 0 10px rgba(134,239,172,0), 0 0 50px rgba(134,239,172,0.45); }
}
@keyframes hs-word-3d {
  0%   { opacity: 0; transform: translateY(60px) rotateX(-45deg) scale(0.85); filter: blur(8px); }
  65%  { transform: translateY(-6px) rotateX(5deg) scale(1.02); filter: blur(0); }
  85%  { transform: translateY(2px) rotateX(-2deg); }
  100% { opacity: 1; transform: translateY(0) rotateX(0deg) scale(1); }
}
@keyframes hs-doctor-shimmer {
  0%   { background-position: -400% center; }
  100% { background-position:  400% center; }
}
@keyframes hs-doctor-glow-pulse {
  0%,100% { filter: drop-shadow(0 0 18px rgba(74,222,128,0.5)) drop-shadow(0 0 40px rgba(74,222,128,0.2)); }
  50%      { filter: drop-shadow(0 0 40px rgba(74,222,128,0.9)) drop-shadow(0 0 80px rgba(74,222,128,0.5)) drop-shadow(0 0 120px rgba(74,222,128,0.2)); }
}
@keyframes hs-sub-in {
  0%   { opacity: 0; transform: translateX(-36px); filter: blur(5px); }
  100% { opacity: 1; transform: translateX(0);     filter: blur(0); }
}
@keyframes hs-btn-elastic {
  0%   { opacity: 0; transform: translateY(28px) scale(0.8); }
  55%  { transform: translateY(-7px) scale(1.05); }
  75%  { transform: translateY(3px) scale(0.98); }
  90%  { transform: translateY(-1px) scale(1.01); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes hs-stat-pop {
  0%   { opacity: 0; transform: translateY(24px) scale(0.7) rotateY(-20deg); }
  60%  { transform: translateY(-4px) scale(1.08) rotateY(3deg); }
  100% { opacity: 1; transform: translateY(0) scale(1) rotateY(0deg); }
}
@keyframes hs-num-shimmer {
  0%   { background-position: -300% center; }
  100% { background-position:  300% center; }
}
@keyframes hs-float-a {
  0%,100% { transform: translateY(0px) rotate(0deg) scale(1); }
  25%      { transform: translateY(-18px) rotate(5deg) scale(1.06); }
  75%      { transform: translateY(-8px) rotate(-3deg) scale(0.97); }
}
@keyframes hs-float-b {
  0%,100% { transform: translateY(0px) rotate(0deg); }
  40%      { transform: translateY(-22px) rotate(-6deg); }
  70%      { transform: translateY(-10px) rotate(4deg); }
}
@keyframes hs-float-c {
  0%,100% { transform: translateY(0px) rotate(0deg); }
  33%      { transform: translateY(-14px) rotate(7deg); }
  66%      { transform: translateY(-24px) rotate(-5deg); }
}
@keyframes hs-icon-birth {
  0%   { opacity: 0; transform: scale(0) rotate(-30deg); filter: blur(10px); }
  50%  { transform: scale(1.22) rotate(8deg); filter: blur(0); }
  75%  { transform: scale(0.92) rotate(-3deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes hs-particle-rise {
  0%   { opacity: 0; transform: translate(0, 0) scale(0.5); }
  15%  { opacity: 1; }
  85%  { opacity: 0.6; }
  100% { opacity: 0; transform: translate(var(--tx, 0), var(--ty, -100px)) scale(0); }
}
@keyframes hs-orb-breathe {
  0%,100% { transform: scale(1) translate(0,0); opacity: 0.5; }
  33%      { transform: scale(1.2) translate(12px,-18px); opacity: 0.7; }
  66%      { transform: scale(0.88) translate(-10px,12px); opacity: 0.38; }
}
@keyframes hs-scan-sweep {
  0%   { top: -3%; opacity: 0; }
  5%   { opacity: 1; }
  90%  { opacity: 0.7; }
  100% { top: 103%; opacity: 0; }
}
@keyframes hs-bottom-wipe {
  from { transform: scaleX(0); opacity: 0; }
  to   { transform: scaleX(1); opacity: 1; }
}
@keyframes hs-divider-grow {
  from { height: 0; opacity: 0; }
  to   { height: 48px; opacity: 1; }
}
@keyframes hs-grid-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes hs-ripple-ring {
  0%   { transform: scale(0.85); opacity: 0.9; }
  100% { transform: scale(2.2);  opacity: 0; }
}
@keyframes hs-leaf-spin {
  to { transform: rotate(360deg) scale(1.3); }
}
@keyframes hs-lock-shake {
  0%,100% { transform: translateX(0); }
  20%      { transform: translateX(-4px) rotate(-3deg); }
  40%      { transform: translateX(4px) rotate(3deg); }
  60%      { transform: translateX(-3px); }
  80%      { transform: translateX(3px); }
}
@keyframes hs-toast-in {
  0%   { opacity: 0; transform: translateY(16px) scale(0.92); }
  60%  { transform: translateY(-3px) scale(1.02); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

/* ─── Entrance animations ─────────────────────────────────── */
.hs-video-cinematic { animation: hs-video-in 2s cubic-bezier(0.22,1,0.36,1) 0.1s both; }
.hs-badge-enter  { animation: hs-badge-drop 0.9s cubic-bezier(0.34,1.56,0.64,1) 0.6s both,
                              hs-badge-glow 2.8s ease 1.8s infinite; }
.hs-w1  { animation: hs-word-3d 0.75s cubic-bezier(0.22,1,0.36,1) 0.85s both; }
.hs-w2  { animation: hs-word-3d 0.75s cubic-bezier(0.22,1,0.36,1) 1.0s  both; }
.hs-w3  { animation: hs-word-3d 0.75s cubic-bezier(0.22,1,0.36,1) 1.15s both; }
.hs-w4  { animation: hs-word-3d 0.75s cubic-bezier(0.22,1,0.36,1) 1.3s  both; }
.hs-w5  { animation: hs-word-3d 0.85s cubic-bezier(0.34,1.56,0.64,1) 1.45s both; }
.hs-sub-enter  { animation: hs-sub-in 0.8s cubic-bezier(0.22,1,0.36,1) 1.7s both; }
.hs-btn1-enter { animation: hs-btn-elastic 0.72s cubic-bezier(0.34,1.56,0.64,1) 1.9s both; }
.hs-btn2-enter { animation: hs-btn-elastic 0.72s cubic-bezier(0.34,1.56,0.64,1) 2.05s both; }
.hs-s1 { animation: hs-stat-pop 0.65s cubic-bezier(0.34,1.56,0.64,1) 2.2s  both; }
.hs-s2 { animation: hs-stat-pop 0.65s cubic-bezier(0.34,1.56,0.64,1) 2.35s both; }
.hs-s3 { animation: hs-stat-pop 0.65s cubic-bezier(0.34,1.56,0.64,1) 2.5s  both; }
.hs-icon-a { animation: hs-icon-birth 0.9s cubic-bezier(0.34,1.56,0.64,1) 1.5s  both,
                         hs-float-a 5.5s ease-in-out 2.5s infinite; }
.hs-icon-b { animation: hs-icon-birth 0.9s cubic-bezier(0.34,1.56,0.64,1) 1.75s both,
                         hs-float-b 7s   ease-in-out 2.75s infinite; }
.hs-icon-c { animation: hs-icon-birth 0.9s cubic-bezier(0.34,1.56,0.64,1) 2.0s  both,
                         hs-float-c 4.8s ease-in-out 3.0s  infinite; }
.hs-grid-reveal { animation: hs-grid-in 2.5s ease 0.6s both; }

/* ─── Doctor shimmer + glow ───────────────────────────────── */
.hs-doctor {
  background: linear-gradient(110deg,
    #4ade80 0%, #86efac 18%, #ffffff 36%,
    #bbf7d0 50%, #4ade80 62%, #ffffff 78%, #86efac 100%);
  background-size: 400% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: hs-doctor-shimmer 3.5s linear 2.2s infinite,
             hs-doctor-glow-pulse 2.8s ease 2.2s infinite;
  display: inline-block;
}

/* ─── Stat number shimmer ─────────────────────────────────── */
.hs-stat-num {
  background: linear-gradient(110deg, #fff 15%, #86efac 40%, #38bdf8 55%, #fff 70%);
  background-size: 300% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: hs-num-shimmer 3s linear 2.8s infinite;
}

/* ─── Scan line ───────────────────────────────────────────── */
.hs-scan {
  position: absolute; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg,
    transparent 0%, rgba(74,222,128,0.25) 12%,
    rgba(134,239,172,0.95) 35%, rgba(255,255,255,1) 50%,
    rgba(134,239,172,0.95) 65%, rgba(74,222,128,0.25) 88%, transparent 100%);
  box-shadow: 0 0 16px rgba(134,239,172,0.8), 0 0 40px rgba(74,222,128,0.5);
  animation: hs-scan-sweep 4.5s ease-in-out 1.5s infinite;
  pointer-events: none; z-index: 4;
}

/* ─── Grid overlay ────────────────────────────────────────── */
.hs-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(134,239,172,0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(134,239,172,0.05) 1px, transparent 1px);
  background-size: 60px 60px;
  pointer-events: none; z-index: 2;
}

/* ─── Vignette ────────────────────────────────────────────── */
.hs-vignette {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.6) 100%);
  pointer-events: none; z-index: 2;
}

/* ─── Orbs ────────────────────────────────────────────────── */
.hs-orb {
  position: absolute; border-radius: 50%;
  filter: blur(65px); pointer-events: none;
  animation: hs-orb-breathe var(--dur, 6s) ease-in-out var(--delay, 0s) infinite;
}

/* ─── Bottom accent ───────────────────────────────────────── */
.hs-bottom-accent {
  position: absolute; bottom: 0; left: 15%; width: 70%; height: 2px;
  background: linear-gradient(90deg,
    transparent, rgba(74,222,128,0.8), rgba(255,255,255,0.7), rgba(74,222,128,0.8), transparent);
  box-shadow: 0 0 24px rgba(74,222,128,0.6), 0 0 60px rgba(74,222,128,0.3);
  animation: hs-bottom-wipe 1.4s cubic-bezier(0.22,1,0.36,1) 2.6s both;
  transform-origin: center;
}

/* ─── Stat divider ────────────────────────────────────────── */
.hs-stat-div {
  width: 1px;
  background: linear-gradient(to bottom, transparent, rgba(134,239,172,0.45), transparent);
  animation: hs-divider-grow 0.8s ease 2.5s both;
  align-self: center; flex-shrink: 0;
}

/* ─── Glass icon ──────────────────────────────────────────── */
.hs-glass {
  backdrop-filter: blur(18px) saturate(1.5);
  transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1),
              box-shadow 0.25s ease, background 0.25s ease, border-color 0.25s ease;
}
.hs-glass:hover {
  transform: scale(1.28) rotate(-8deg) translateY(-5px) !important;
  box-shadow: 0 24px 60px rgba(74,222,128,0.5), 0 0 40px rgba(74,222,128,0.3);
  background: rgba(255,255,255,0.22) !important;
  border-color: rgba(134,239,172,0.6) !important;
}

/* ─── Badge hover ─────────────────────────────────────────── */
.hs-badge-el {
  cursor: default;
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), background 0.2s ease;
}
.hs-badge-el:hover {
  transform: scale(1.06);
  background: rgba(255,255,255,0.16) !important;
}
.hs-leaf-icon {
  transition: transform 0.6s cubic-bezier(0.34,1.56,0.64,1);
}
.hs-badge-el:hover .hs-leaf-icon {
  animation: hs-leaf-spin 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards;
}

/* ─── Primary button ──────────────────────────────────────── */
.hs-cta-primary {
  position: relative; overflow: hidden;
  transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1),
              box-shadow 0.22s ease, filter 0.22s ease;
}
.hs-cta-primary::before {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 55%);
  opacity: 0; transition: opacity 0.2s;
}
.hs-cta-primary:not(:disabled):hover::before { opacity: 1; }
.hs-cta-primary:not(:disabled):hover {
  transform: translateY(-5px) scale(1.04);
  box-shadow: 0 22px 60px rgba(74,222,128,0.65), 0 0 35px rgba(74,222,128,0.35);
  filter: brightness(1.12);
}
.hs-cta-primary:not(:disabled):active { transform: scale(0.97); }

/* ─── Disabled button style ───────────────────────────────── */
.hs-cta-primary:disabled,
.hs-cta-outline:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  filter: grayscale(0.3);
}

/* ─── Ripple ring around primary CTA ─────────────────────── */
.hs-ripple-wrap { position: relative; display: inline-block; }
.hs-ripple-wrap::after {
  content: '';
  position: absolute; inset: -4px;
  border: 2px solid rgba(74,222,128,0.55);
  border-radius: 8px;
  animation: hs-ripple-ring 2.2s ease-out 2.6s infinite;
  pointer-events: none;
}

/* ─── Outline button ──────────────────────────────────────── */
.hs-cta-outline {
  transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1),
              box-shadow 0.22s ease, background 0.22s ease;
}
.hs-cta-outline:not(:disabled):hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 40px rgba(255,255,255,0.2), inset 0 0 24px rgba(255,255,255,0.06);
  background: rgba(255,255,255,0.13) !important;
}
.hs-cta-outline:not(:disabled):active { transform: scale(0.97); }

/* ─── Stat card hover ─────────────────────────────────────── */
.hs-stat-card {
  transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1), background 0.22s ease;
  border-radius: 14px; padding: 10px 18px; cursor: default;
}
.hs-stat-card:hover {
  transform: translateY(-5px) scale(1.08);
  background: rgba(255,255,255,0.08);
}

/* ─── Particles ───────────────────────────────────────────── */
.hs-pt {
  position: absolute; border-radius: 50%;
  background: rgba(134,239,172,0.8);
  pointer-events: none; z-index: 3;
  animation: hs-particle-rise var(--dur) ease-out var(--delay) infinite;
}

/* ─── Auth toast ──────────────────────────────────────────── */
.hs-auth-toast {
  animation: hs-toast-in 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
}
.hs-lock-shake {
  animation: hs-lock-shake 0.45s ease both;
}

/* ─── Perspective ─────────────────────────────────────────── */
.hs-headline-wrap { perspective: 1000px; }
.hs-headline-wrap span { display: inline-block; }
`;

const HeroSection = () => {
  const badgeText       = ("AI-Powered Crop Health Detection");
  const headlinePrefix  = ("Your Crops Deserve a");
  const headlineHighlight = ("Doctor");
  const subheadline     = (
    "Detect plant diseases instantly with AI. Upload a photo of any leaf and get treatment recommendations, weather insights, and preventive care tips."
  );
  const ctaPrimary      = ("Scan Your Crop Now");
  const ctaSecondary    = ("Learn How It Works");
  const statDiseases    = ("Diseases Detected");
  const statAccuracy    = ("Accuracy Rate");
  const statScans       = ("Scans Completed");

  // ── Auth state ──────────────────────────────────────────────────────────────
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showToast, setShowToast] = React.useState(false);
  const [toastShake, setToastShake] = React.useState(false);

  const handleLockedClick = () => {
    if (showToast) {
      // Already showing — shake it again
      setToastShake(false);
      setTimeout(() => setToastShake(true), 10);
      return;
    }
    setShowToast(true);
    setToastShake(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  const scrollToUpload = () => {
    if (!isAuthenticated) { handleLockedClick(); return; }
    document.getElementById("upload-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLearnMore = () => {
    if (!isAuthenticated) { handleLockedClick(); return; }
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
  };
  // ────────────────────────────────────────────────────────────────────────────

  const particles = [
    { left: "12%", top: "72%", size: 5,  dur: "4.2s", delay: "0s",   tx: "20px",  ty: "-120px" },
    { left: "22%", top: "65%", size: 3,  dur: "3.8s", delay: "0.7s", tx: "-15px", ty: "-100px" },
    { left: "35%", top: "78%", size: 4,  dur: "5s",   delay: "1.4s", tx: "10px",  ty: "-130px" },
    { left: "8%",  top: "58%", size: 3,  dur: "4.5s", delay: "2.1s", tx: "25px",  ty: "-90px"  },
    { left: "48%", top: "70%", size: 6,  dur: "3.5s", delay: "0.3s", tx: "-20px", ty: "-110px" },
    { left: "18%", top: "80%", size: 3,  dur: "4.8s", delay: "1.8s", tx: "12px",  ty: "-140px" },
    { left: "30%", top: "62%", size: 4,  dur: "4s",   delay: "2.8s", tx: "-8px",  ty: "-100px" },
    { left: "42%", top: "82%", size: 5,  dur: "5.2s", delay: "0.5s", tx: "18px",  ty: "-125px" },
  ];

  return (
    <>
      <style>{STYLES}</style>

      <section className="relative min-h-screen flex items-center overflow-hidden">

        {/* ── Deep atmosphere orbs ── */}
        <div className="hs-orb" style={{
          width: 650, height: 650, top: "-18%", left: "-12%",
          background: "radial-gradient(circle, rgba(74,222,128,0.22), transparent 65%)",
          "--dur": "7s", "--delay": "0s",
        } as React.CSSProperties} />
        <div className="hs-orb" style={{
          width: 520, height: 520, bottom: "0%", right: "4%",
          background: "radial-gradient(circle, rgba(56,189,248,0.2), transparent 65%)",
          "--dur": "9s", "--delay": "1.5s",
        } as React.CSSProperties} />
        <div className="hs-orb" style={{
          width: 320, height: 320, top: "38%", right: "42%",
          background: "radial-gradient(circle, rgba(74,222,128,0.12), transparent 65%)",
          "--dur": "5.5s", "--delay": "0.8s",
        } as React.CSSProperties} />

        {/* ── Particles ── */}
        {particles.map((p, i) => (
          <div
            key={i}
            className="hs-pt"
            style={{
              left: p.left, top: p.top,
              width: p.size, height: p.size,
              "--dur": p.dur, "--delay": p.delay,
              "--tx": p.tx, "--ty": p.ty,
            } as React.CSSProperties}
          />
        ))}

        {/* ── Background Video ── */}
        <div className="absolute inset-0">
          <video
            src={heroVideo}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="hs-video-cinematic w-full h-full object-cover"
            onEnded={(e) => e.currentTarget.play()}
          />
          <div className="hs-grid hs-grid-reveal" />
          <div className="hs-scan" />
          <div className="hs-vignette" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/65 to-foreground/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/20 via-transparent to-transparent" />
        </div>

        {/* ── Bottom accent ── */}
        <div className="hs-bottom-accent" />

        {/* ── Auth Toast — login required hint ── */}
        {showToast && (
          <div
            className="hs-auth-toast fixed bottom-8 left-1/2 z-50 -translate-x-1/2 flex items-center gap-3 px-5 py-3 rounded-2xl border border-white/20 backdrop-blur-xl shadow-2xl"
            style={{ background: "rgba(15,30,15,0.88)" }}
          >
            <span className={toastShake ? "hs-lock-shake" : ""} style={{ fontSize: 20 }}>🔒</span>
            <p className="text-white/90 text-sm font-medium">
              Please{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-green-400 font-bold underline underline-offset-2 hover:text-green-300 transition-colors"
              >
                Login
              </button>
              {" "}or{" "}
              <button
                onClick={() => navigate("/signup")}
                className="text-green-400 font-bold underline underline-offset-2 hover:text-green-300 transition-colors"
              >
                Sign Up
              </button>
              {" "}to access this feature
            </p>
          </div>
        )}

        {/* ── Content ── */}
        <div className="relative z-10 container mx-auto px-6 py-20">
          <div className="max-w-3xl">

            {/* Badge */}
            <div className="hs-badge-enter hs-badge-el inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-md rounded-full px-4 py-2 mb-8 border border-primary-foreground/20 animate-fade-in">
              <Leaf className="hs-leaf-icon w-4 h-4 text-healthy" />
              <span className="text-primary-foreground/90 text-sm font-medium">
                {badgeText}
              </span>
            </div>

            {/* Headline */}
            <h1 className="hs-headline-wrap font-display text-5xl md:text-6xl lg:text-7xl font-bold text-primary-foreground mb-6 leading-tight animate-slide-up">
                <span className="hs-w1">Your</span>{" "}
                <span className="hs-w2">Crops</span>{" "}
                <span className="hs-w3">Deserve</span>{" "}
                <span className="hs-w4">a</span>{" "}
                <span className="hs-w5 hs-doctor text-secondary">{headlineHighlight}</span>
            </h1>

              {/* Subheadline */}
            <p
              className="hs-sub-enter text-xl md:text-2xl text-primary-foreground/80 mb-10 leading-relaxed max-w-2xl animate-slide-up"
              style={{ animationDelay: "0.1s" }}
            >
              {subheadline}
            </p>

            {/* CTA Buttons — disabled until logged in */}
            <div
              className="flex flex-wrap gap-4 mb-16 animate-slide-up"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="hs-btn1-enter hs-ripple-wrap">
                <Button
                  variant="hero"
                  onClick={scrollToUpload}
                  disabled={!isAuthenticated}
                  className="hs-cta-primary"
                  title={!isAuthenticated ? "Login to use this feature" : undefined}
                >
                  <Leaf className="w-5 h-5" />
                  {ctaPrimary}
                  {!isAuthenticated && <span className="ml-2 text-xs opacity-70">🔒</span>}
                </Button>
              </div>
              <div className="hs-btn2-enter">
                <Button
                  variant="heroOutline"
                  onClick={handleLearnMore}
                  disabled={!isAuthenticated}
                  className="hs-cta-outline"
                  title={!isAuthenticated ? "Login to use this feature" : undefined}
                >
                  {ctaSecondary}
                  {!isAuthenticated && <span className="ml-2 text-xs opacity-70">🔒</span>}
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div
              className="grid grid-cols-3 gap-0 max-w-lg animate-slide-up"
              style={{ animationDelay: "0.3s" }}
            >
              <div className="hs-s1 hs-stat-card text-center">
                <p className="hs-stat-num text-3xl font-display font-bold text-primary-foreground">
                  38+
                </p>
                <p className="text-primary-foreground/60 text-sm mt-1">{statDiseases}</p>
              </div>

              <div className="hs-s2 hs-stat-card text-center relative">
                <div className="hs-stat-div absolute left-0 top-1/2 -translate-y-1/2" style={{ height: 48 }} />
                <p className="hs-stat-num text-3xl font-display font-bold text-primary-foreground">
                  95%
                </p>
                <p className="text-primary-foreground/60 text-sm mt-1">{statAccuracy}</p>
                <div className="hs-stat-div absolute right-0 top-1/2 -translate-y-1/2" style={{ height: 48 }} />
              </div>

              <div className="hs-s3 hs-stat-card text-center">
                <p className="hs-stat-num text-3xl font-display font-bold text-primary-foreground">
                  50K+
                </p>
                <p className="text-primary-foreground/60 text-sm mt-1">{statScans}</p>
              </div>
            </div>

          </div>
        </div>

        {/* ── Floating Icons ── */}
        <div className="hs-icon-a absolute right-10 top-1/4 hidden lg:block">
          <div className="hs-glass bg-primary-foreground/10 rounded-2xl p-4 border border-primary-foreground/20">
            <Cloud className="w-8 h-8 text-accent" />
          </div>
        </div>

        <div className="hs-icon-b absolute right-32 top-1/2 hidden lg:block" style={{ animationDelay: "1s" }}>
          <div className="hs-glass bg-primary-foreground/10 rounded-2xl p-4 border border-primary-foreground/20">
            <Droplets className="w-8 h-8 text-accent" />
          </div>
        </div>

        <div className="hs-icon-c absolute right-20 bottom-1/4 hidden lg:block" style={{ animationDelay: "2s" }}>
          <div className="hs-glass bg-primary-foreground/10 rounded-2xl p-4 border border-primary-foreground/20">
            <Thermometer className="w-8 h-8 text-secondary" />
          </div>
        </div>

      </section>
    </>
  );
};

export default HeroSection;