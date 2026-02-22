import { Camera, Cpu, FileText, Cloud, Leaf, Zap } from "lucide-react";
import { useMemo, useEffect, useRef } from "react";

const features = [
  {
    icon: Camera,
    title: "Simple Photo Upload",
    description: "Just snap a picture of your crop's leaf using your phone or upload an existing image.",
    color: "primary"
  },
  {
    icon: Cpu,
    title: "AI-Powered Detection",
    description: "Our trained neural network analyzes leaf patterns to identify 38+ plant diseases.",
    color: "secondary"
  },
  {
    icon: FileText,
    title: "Detailed Reports",
    description: "Get comprehensive treatment plans, fertilizer recommendations, and prevention tips.",
    color: "accent"
  },
  {
    icon: Cloud,
    title: "Weather Integration",
    description: "Combines local weather data to predict disease spread and optimize treatment timing.",
    color: "primary"
  },
  {
    icon: Leaf,
    title: "Multi-Crop Support",
    description: "Works with tomatoes, potatoes, corn, peppers, grapes, and many more crops.",
    color: "healthy"
  },
  {
    icon: Zap,
    title: "Instant Results",
    description: "Get diagnosis and recommendations in under 5 seconds, even with slow connections.",
    color: "secondary"
  }
];

const getColorClasses = (color: string) => {
  switch (color) {
    case "primary": return "bg-primary/10 text-primary";
    case "secondary": return "bg-secondary/10 text-secondary";
    case "accent": return "bg-accent/10 text-accent";
    case "healthy": return "bg-healthy/10 text-healthy";
    default: return "bg-primary/10 text-primary";
  }
};

const STYLES = `
@keyframes fs-fade-up {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fs-scale-in {
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes fs-slide-up {
  from { opacity: 0; transform: translateY(60px); }
  to { opacity: 1; transform: translateY(0); }
}

.fs-header,
.fs-badge,
.fs-card {
  opacity: 0;
}

.fs-header.fs-visible {
  animation: fs-fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.fs-badge.fs-visible {
  animation: fs-scale-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.fs-card.fs-visible {
  animation: fs-slide-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.fs-card {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
}

.fs-card:hover {
  transform: translateY(-12px) scale(1.02);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15) !important;
}

.fs-icon-wrapper {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), rotate 0.3s ease;
}

.fs-card:hover .fs-icon-wrapper {
  transform: scale(1.15);
  rotate: 8deg;
}

.fs-card.fs-hidden {
  opacity: 0;
  animation: none;
}
`;

const FeaturesSection = () => {
  const headingBadge = ("Why Choose AgriSense");
  const headingLine1 = ("Powerful Features for");
  const headingHighlight = ("Smarter Farming");
  const headingDesc = (
    "Everything you need to protect your crops and maximize your yield, powered by cutting-edge AI technology."
  );

  const featureTitles = useMemo(() => features.map((f) => f.title), []);
  const featureDescriptions = useMemo(() => features.map((f) => f.description), []);

  const titles = (featureTitles);
  const descriptions = (featureDescriptions);

  // Refs for animations
  const badgeRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px'
    };

    const observerCallback = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('fs-hidden');
          entry.target.classList.add('fs-visible');
          void entry.target.offsetWidth; // Force reflow
        } else {
          entry.target.classList.remove('fs-visible');
          entry.target.classList.add('fs-hidden');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // Observe badge and header
    if (badgeRef.current) observer.observe(badgeRef.current);
    if (headerRef.current) observer.observe(headerRef.current);

    // Observe all cards
    cardsRef.current.forEach(card => {
      if (card) observer.observe(card);
    });

    return () => {
      if (badgeRef.current) observer.unobserve(badgeRef.current);
      if (headerRef.current) observer.unobserve(headerRef.current);
      cardsRef.current.forEach(card => {
        if (card) observer.unobserve(card);
      });
    };
  }, []);

  return (
    <>
      <style>{STYLES}</style>
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span 
              ref={badgeRef}
              className="fs-badge inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4"
            >
              {headingBadge}
            </span>
            <div ref={headerRef} className="fs-header">
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                {headingLine1} <br />
                <span className="text-primary">{headingHighlight}</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {headingDesc}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                ref={el => cardsRef.current[index] = el}
                className="fs-card group bg-card rounded-2xl p-6 shadow-soft"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`fs-icon-wrapper w-14 h-14 rounded-xl ${getColorClasses(feature.color)} flex items-center justify-center mb-5`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">
                  {titles[index] || feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {descriptions[index] || feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default FeaturesSection;