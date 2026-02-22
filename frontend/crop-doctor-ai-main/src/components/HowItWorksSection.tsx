import { Upload, Cpu, FileCheck } from "lucide-react";
import { useMemo, useEffect, useRef } from "react";


const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Upload Leaf Photo",
    description: "Take a clear photo of the affected leaf or upload an existing image from your gallery."
  },
  {
    number: "02",
    icon: Cpu,
    title: "AI Analysis",
    description: "Our deep learning model processes the image to identify disease patterns and symptoms."
  },
  {
    number: "03",
    icon: FileCheck,
    title: "Get Results",
    description: "Receive detailed diagnosis, treatment steps, and preventive care recommendations."
  }
];

const STYLES = `
@keyframes hiw-fade-up {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes hiw-scale-in {
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes hiw-slide-up {
  from { opacity: 0; transform: translateY(50px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes hiw-line-draw {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

.hiw-header,
.hiw-badge,
.hiw-step,
.hiw-line {
  opacity: 0;
}

.hiw-header.hiw-visible {
  animation: hiw-fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.hiw-badge.hiw-visible {
  animation: hiw-scale-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.hiw-step.hiw-visible {
  animation: hiw-slide-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.hiw-line {
  transform: scaleX(0);
  transform-origin: left;
}

.hiw-line.hiw-visible {
  animation: hiw-line-draw 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.3s forwards;
}

.hiw-step.hiw-hidden,
.hiw-header.hiw-hidden,
.hiw-badge.hiw-hidden,
.hiw-line.hiw-hidden {
  opacity: 0;
  animation: none;
}

.hiw-number-badge {
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.hiw-step:hover .hiw-number-badge {
  transform: scale(1.15) rotate(360deg);
}

.hiw-icon-box {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.hiw-step:hover .hiw-icon-box {
  transform: translateY(-8px) scale(1.05);
}

.hiw-icon {
  transition: transform 0.5s ease;
}

.hiw-step:hover .hiw-icon {
  transform: rotate(360deg) scale(1.2);
}
`;

const HowItWorksSection = () => {
  const badgeText = "Simple Process" ;
  const headingText = "How It Works";
  const descText = "Get accurate disease diagnosis in three simple steps";

  const stepTitlesBase = useMemo(() => steps.map((s) => s.title), []);
  const stepDescriptionsBase = useMemo(() => steps.map((s) => s.description), []);

  const stepTitles = stepTitlesBase;
  const stepDescriptions = stepDescriptionsBase;

  // Refs
  const badgeRef = useRef(null);
  const headerRef = useRef(null);
  const lineRef = useRef(null);
  const stepsRef = useRef([]);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.2,
      rootMargin: '0px'
    };

    const observerCallback = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('hiw-hidden');
          entry.target.classList.add('hiw-visible');
          void entry.target.offsetWidth;
        } else {
          entry.target.classList.remove('hiw-visible');
          entry.target.classList.add('hiw-hidden');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    if (badgeRef.current) observer.observe(badgeRef.current);
    if (headerRef.current) observer.observe(headerRef.current);
    if (lineRef.current) observer.observe(lineRef.current);
    
    stepsRef.current.forEach(step => {
      if (step) observer.observe(step);
    });

    return () => {
      if (badgeRef.current) observer.unobserve(badgeRef.current);
      if (headerRef.current) observer.unobserve(headerRef.current);
      if (lineRef.current) observer.unobserve(lineRef.current);
      stepsRef.current.forEach(step => {
        if (step) observer.unobserve(step);
      });
    };
  }, []);

  return (
    <>
      <style>{STYLES}</style>
      <section id="how-it-works" className="py-24 gradient-sky">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span 
              ref={badgeRef}
              className="hiw-badge inline-block px-4 py-2 bg-accent/20 text-accent rounded-full text-sm font-medium mb-4"
            >
              {badgeText}
            </span>
            <div ref={headerRef} className="hiw-header">
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                {headingText}
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {descText}
              </p>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connection Lines */}
              <div 
                ref={lineRef}
                className="hiw-line hidden md:block absolute top-20 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary via-secondary to-accent"
              />

              {steps.map((step, index) => (
                <div
                  key={index}
                  ref={el => stepsRef.current[index] = el}
                  className="hiw-step relative text-center"
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  {/* Step Number Badge */}
                  <div className="hiw-number-badge inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground font-display text-xl font-bold mb-6 shadow-elevated relative z-10">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="hiw-icon-box w-20 h-20 mx-auto rounded-2xl bg-card shadow-card flex items-center justify-center mb-6">
                    <step.icon className="hiw-icon w-10 h-10 text-primary" />
                  </div>

                  {/* Content */}
                  <h3 className="font-display text-xl font-bold text-foreground mb-3">
                    {stepTitles[index] || step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {stepDescriptions[index] || step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HowItWorksSection;