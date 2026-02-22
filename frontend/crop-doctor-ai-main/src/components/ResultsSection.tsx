import { AlertTriangle, CheckCircle, Leaf, Pill, Shield, Clock, Droplets, ThermometerSun } from "lucide-react";
import { AnalysisResult } from "./UploadSection";
import diseasedLeaf from "@/assets/diseased-leaf.jpg";

/* ─────────────────────────────────────────────────────────────
   ANIMATION STYLES
───────────────────────────────────────────────────────────── */
const STYLES = `
@keyframes rs-fade-up {
  from { opacity: 0; transform: translateY(36px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes rs-fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes rs-slide-left {
  from { opacity: 0; transform: translateX(-44px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes rs-slide-right {
  from { opacity: 0; transform: translateX(44px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes rs-scale-in {
  from { opacity: 0; transform: scale(0.88); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes rs-pop {
  0%   { opacity: 0; transform: scale(0.5) rotate(-6deg); }
  65%  { transform: scale(1.08) rotate(1deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes rs-badge-in {
  0%   { opacity: 0; transform: scale(0.6) translateY(-8px); }
  70%  { transform: scale(1.1); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes rs-confidence-bar {
  from { width: 0%; }
}
@keyframes rs-count-shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}
@keyframes rs-list-item {
  from { opacity: 0; transform: translateX(-14px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes rs-check-pop {
  0%   { opacity: 0; transform: scale(0) rotate(-20deg); }
  60%  { transform: scale(1.2) rotate(5deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes rs-float {
  0%,100% { transform: translateY(0px); }
  50%      { transform: translateY(-7px); }
}
@keyframes rs-glow-pulse {
  0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.4); }
  50%      { box-shadow: 0 0 0 10px rgba(34,197,94,0); }
}
@keyframes rs-img-reveal {
  from { opacity: 0; transform: scale(1.06); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes rs-number-in {
  from { opacity: 0; transform: translateY(10px) scale(0.8); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes rs-weather-slide {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Entrance classes */
.rs-header-in       { animation: rs-fade-up   0.75s cubic-bezier(0.22,1,0.36,1) 0.05s both; }
.rs-main-card-in    { animation: rs-scale-in  0.7s  cubic-bezier(0.22,1,0.36,1) 0.15s both; }
.rs-img-reveal      { animation: rs-img-reveal 0.85s cubic-bezier(0.22,1,0.36,1) 0.2s  both; }
.rs-info-in         { animation: rs-slide-right 0.7s cubic-bezier(0.22,1,0.36,1) 0.3s  both; }
.rs-badge-in        { animation: rs-badge-in  0.55s cubic-bezier(0.34,1.56,0.64,1) 0.45s both; }
.rs-title-in        { animation: rs-fade-up   0.55s cubic-bezier(0.22,1,0.36,1) 0.55s  both; }
.rs-meta-in         { animation: rs-fade-up   0.5s  cubic-bezier(0.22,1,0.36,1) 0.65s  both; }
.rs-weather-in      { animation: rs-weather-slide 0.5s cubic-bezier(0.22,1,0.36,1) 0.75s both; }
.rs-confidence-in   { animation: rs-fade-in   0.5s  ease 0.35s both; }
.rs-bar-animate     { animation: rs-confidence-bar 1.4s cubic-bezier(0.22,1,0.36,1) 0.5s both; }
.rs-treatment-in    { animation: rs-slide-left  0.65s cubic-bezier(0.22,1,0.36,1) 0.55s both; }
.rs-prevention-in   { animation: rs-slide-right 0.65s cubic-bezier(0.22,1,0.36,1) 0.65s both; }
.rs-number-pop      { animation: rs-number-in  0.45s cubic-bezier(0.34,1.56,0.64,1) both; }
.rs-icon-float      { animation: rs-float 3.2s ease-in-out infinite; }

/* List items */
.rs-list-item { animation: rs-list-item 0.42s cubic-bezier(0.22,1,0.36,1) both; }
.rs-check-pop { animation: rs-check-pop 0.45s cubic-bezier(0.34,1.56,0.64,1) both; }

/* Hover: cards */
.rs-card-hover {
  transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease;
}
.rs-card-hover:hover {
  transform: translateY(-5px) scale(1.005);
  box-shadow: 0 28px 64px rgba(0,0,0,0.13) !important;
}

/* Hover: icon badge */
.rs-icon-badge {
  transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1), background 0.2s ease;
}
.rs-icon-badge:hover {
  transform: scale(1.18) rotate(-5deg);
}

/* Confidence number shimmer */
.rs-confidence-num {
  background: linear-gradient(110deg, #fff 25%, #a7f3d0 48%, #fff 65%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: rs-count-shimmer 2.4s linear infinite;
}

/* Severity badge pulse (for high) */
.rs-severity-high { animation: rs-glow-pulse 2s ease infinite; }

/* Step number bounce on hover */
.rs-step-num {
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
}
.rs-step-num:hover { transform: scale(1.25); }

/* CheckCircle icon hover */
.rs-check-icon {
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), color 0.2s;
}
.rs-check-icon:hover { transform: scale(1.3) rotate(10deg); }

/* Row hover highlight */
.rs-list-row {
  transition: background 0.18s ease, padding-left 0.18s ease;
  border-radius: 8px; padding: 4px 6px; margin: -4px -6px;
}
.rs-list-row:hover {
  background: rgba(34,197,94,0.06);
  padding-left: 10px;
}
`;

interface ResultsSectionProps {
  result: AnalysisResult;
}

const ResultsSection = ({ result }: ResultsSectionProps) => {
  const titleText = "Analysis Results";
  const subtitleText = "Here's what our AI detected and recommends";
  const confidenceText = "Confidence Score";
  const severityText = "Severity";
  const recoveryText = "Recovery";
  const fertilizerText = "Fertilizer";
  const weatherImpactText = "Weather Impact";
  const weatherNote =
    "Current humidity (78%) may slow recovery. Consider indoor treatment or protective covering during morning dew.";
  const treatmentStepsText = "Treatment Steps";
  const preventionTipsText = "Prevention Tips";

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "text-healthy bg-healthy/10 border-healthy/30";
      case "medium": return "text-warning bg-warning/10 border-warning/30";
      case "high": return "text-disease bg-disease/10 border-disease/30";
      default: return "text-muted-foreground bg-muted border-border";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "low": return <CheckCircle className="w-5 h-5" />;
      case "medium": return <AlertTriangle className="w-5 h-5" />;
      case "high": return <AlertTriangle className="w-5 h-5" />;
      default: return <Leaf className="w-5 h-5 rs-icon-float" />;
    }
  };

  return (
    <>
      <style>{STYLES}</style>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-6">

          {/* Header */}
          <div className="rs-header-in text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              {titleText}
            </h2>
            <p className="text-muted-foreground text-lg">
              {subtitleText}
            </p>
          </div>

          <div className="max-w-5xl mx-auto">

            {/* Main Result Card */}
            <div className="rs-main-card-in rs-card-hover bg-card rounded-3xl shadow-elevated overflow-hidden mb-8">
              <div className="grid md:grid-cols-2 gap-0">

                {/* Image Side */}
                <div className="relative aspect-square md:aspect-auto overflow-hidden">
                  <img
                    src={diseasedLeaf}
                    alt="Analyzed leaf"
                    className="rs-img-reveal w-full h-full object-cover"
                  />
                  <div className="rs-confidence-in absolute bottom-4 left-4 right-4 bg-foreground/80 backdrop-blur-sm rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-primary-foreground font-medium">{confidenceText}</span>
                      <span className="rs-confidence-num font-display text-2xl font-bold">
                        {result.confidence}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 bg-primary-foreground/20 rounded-full overflow-hidden">
                      <div
                        className="rs-bar-animate h-full bg-healthy rounded-full"
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Info Side */}
                <div className="rs-info-in p-8">
                  <div className={`rs-badge-in inline-flex items-center gap-2 px-4 py-2 rounded-full border ${getSeverityColor(result.severity)} ${result.severity === "high" ? "rs-severity-high" : ""} mb-6`}>
                    {getSeverityIcon(result.severity)}
                    <span className="font-medium capitalize">{result.severity} {severityText}</span>
                  </div>

                  <h3 className="rs-title-in font-display text-3xl font-bold text-foreground mb-4">
                    {result.disease}
                  </h3>

                  <div className="rs-meta-in space-y-4">
                    <div className="rs-list-row flex items-center gap-3 text-muted-foreground">
                      <Clock className="w-5 h-5 text-primary rs-icon-badge" />
                      <span>{recoveryText}: <strong className="text-foreground">{result.recoveryTime}</strong></span>
                    </div>
                    <div className="rs-list-row flex items-center gap-3 text-muted-foreground">
                      <Droplets className="w-5 h-5 text-accent rs-icon-badge" />
                      <span>{fertilizerText}: <strong className="text-foreground">{result.fertilizer}</strong></span>
                    </div>
                  </div>

                  {/* Weather Integration Mock */}
                  <div className="rs-weather-in mt-8 p-4 bg-muted rounded-xl">
                    <div className="flex items-center gap-2 mb-3">
                      <ThermometerSun className="w-5 h-5 text-secondary rs-icon-badge" />
                      <span className="font-semibold text-foreground">{weatherImpactText}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {weatherNote}
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Treatment & Prevention Grid */}
            <div className="grid md:grid-cols-2 gap-6">

              {/* Treatment Card */}
              <div className="rs-treatment-in rs-card-hover bg-card rounded-2xl shadow-card p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="rs-icon-badge w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Pill className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="font-display text-xl font-bold text-foreground">{treatmentStepsText}</h4>
                </div>
                <ul className="space-y-4">
                  {result.treatment.map((step, index) => (
                    <li
                      key={index}
                      className="rs-list-item rs-list-row flex gap-3"
                      style={{ animationDelay: `${0.65 + index * 0.07}s` }}
                    >
                      <span
                        className="rs-step-num flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center"
                      >
                        {index + 1}
                      </span>
                      <span className="text-muted-foreground">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prevention Card */}
              <div className="rs-prevention-in rs-card-hover bg-card rounded-2xl shadow-card p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="rs-icon-badge w-12 h-12 rounded-xl bg-healthy/10 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-healthy" />
                  </div>
                  <h4 className="font-display text-xl font-bold text-foreground">{preventionTipsText}</h4>
                </div>
                <ul className="space-y-4">
                  {result.prevention.map((tip, index) => (
                    <li
                      key={index}
                      className="rs-list-item rs-list-row flex gap-3"
                      style={{ animationDelay: `${0.75 + index * 0.07}s` }}
                    >
                      <CheckCircle
                        className="rs-check-icon rs-check-pop w-5 h-5 text-healthy flex-shrink-0 mt-0.5"
                        style={{ animationDelay: `${0.75 + index * 0.07}s` }}
                      />
                      <span className="text-muted-foreground">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ResultsSection;