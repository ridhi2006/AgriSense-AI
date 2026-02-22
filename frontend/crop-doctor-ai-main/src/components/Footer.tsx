import { Leaf, Twitter, Facebook, Instagram, Mail, Phone, MapPin } from "lucide-react";
import { useMemo } from "react";

const Footer = () => {
  const brandDesc = 
    "Empowering farmers with AI-powered crop health detection. Protect your harvest, increase your yield, and farm smarter.";
  const quickLinksTitle =("Quick Links");
  const contactTitle =("Contact Us");
  const copyrightText =("© 2024 AgriSense. All rights reserved.");
  const privacyText =("Privacy Policy");
  const termsText =("Terms of Service");

  const linkLabelsBase = useMemo(
    () => ["Home", "Features", "How It Works", "Pricing", "Contact"],
    []
  );
  const linkLabels = (linkLabelsBase);

  return (
    <footer className="bg-foreground text-primary-foreground py-16">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Leaf className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display text-2xl font-bold">AgriSense</span>
            </div>
            <p className="text-primary-foreground/70 max-w-md mb-6">
              {brandDesc}
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-lg mb-4">{quickLinksTitle}</h4>
            <ul className="space-y-3 text-primary-foreground/70">
              <li><a href="#" className="hover:text-primary-foreground transition-colors">{linkLabels[0] || "Home"}</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">{linkLabels[1] || "Features"}</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">{linkLabels[2] || "How It Works"}</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">{linkLabels[3] || "Pricing"}</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">{linkLabels[4] || "Contact"}</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-bold text-lg mb-4">{contactTitle}</h4>
            <ul className="space-y-3 text-primary-foreground/70">
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary" />
                <span>hello@agrisense.ai</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-primary" />
                <span>Bangalore, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-foreground/50 text-sm">
            {copyrightText}
          </p>
          <div className="flex gap-6 text-sm text-primary-foreground/50">
            <a href="#" className="hover:text-primary-foreground transition-colors">{privacyText}</a>
            <a href="#" className="hover:text-primary-foreground transition-colors">{termsText}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;