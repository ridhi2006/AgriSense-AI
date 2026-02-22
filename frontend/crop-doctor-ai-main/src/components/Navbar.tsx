import { useState } from "react";
import {useEffect} from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Leaf, Menu, X, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showB2BToast, setShowB2BToast] = useState(false);
  const[showTranslate, setShowTranslate] = useState(false);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isTranslated =
        document.body.classList.contains("translated-ltr") ||
        document.body.classList.contains("translated-rtl");

      const navbar = document.querySelector("nav");

      if (navbar) {
        if (isTranslated) {
          (navbar as HTMLElement).style.top = "40px";
        } else {
          (navbar as HTMLElement).style.top = "0px";
        }
      }
    });

    observer.observe(document.body, { attributes: true });

    return () => observer.disconnect();
  }, []);

  const { user, signOut, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const navHome        = "Home";
  const navScan        = "Scan";
  const navFeatures    = "Features";
  const navAbout       = "About";
  const navMandi       = "Mandi";
  const loginText      = "Login";
  const getStartedText = "Get Started";
  const signOutText    = "Sign Out";
  const signedInAsText = "Signed in as";

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleB2BClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      setShowB2BToast(true);
      setTimeout(() => setShowB2BToast(false), 3500);
    }
  };

  const navbarVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const mobileMenuVariants = {
    hidden:  { opacity: 0, height: 0,    transition: { duration: 0.3, ease: "easeInOut" } },
    visible: { opacity: 1, height: "auto", transition: { duration: 0.3, ease: "easeInOut" } }
  };

  const menuItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({ opacity: 1, x: 0, transition: { delay: i * 0.1, duration: 0.3 } })
  };

  return (
    <>
      <style>
{`
/* Google Translate Navbar Fix */

.goog-te-banner-frame.skiptranslate {
  position: fixed !important;
  top: 0px !important;
  z-index: 9999 !important;
  display: none !important;
}

body {
  top: 0px !important;
}

body.translated-ltr,
body.translated-rtl {
  margin-top: 40px !important;
}
`}
</style>
      <AnimatePresence>
        {showB2BToast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.35 }}
            className="fixed bottom-8 left-1/2 z-[100] -translate-x-1/2 flex items-center gap-3 px-5 py-3 rounded-2xl border border-white/20 backdrop-blur-xl shadow-2xl"
            style={{ background: "rgba(15,30,15,0.88)" }}
          >
            <span style={{ fontSize: 20 }}>🔒</span>
            <p className="text-white/90 text-sm font-medium">
              Please{" "}
              <button
                onClick={() => { setShowB2BToast(false); navigate("/login"); }}
                className="text-green-400 font-bold underline underline-offset-2 hover:text-green-300 transition-colors"
              >
                Login
              </button>
              {" "}or{" "}
              <button
                onClick={() => { setShowB2BToast(false); navigate("/signup"); }}
                className="text-green-400 font-bold underline underline-offset-2 hover:text-green-300 transition-colors"
              >
                Sign Up
              </button>
              {" "}to access B2B Platform
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50"
        initial="hidden"
        animate="visible"
        variants={navbarVariants}
      >
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <motion.div
                className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center"
                whileHover={{ scale: 1.1, rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </motion.div>
              <span className="font-display text-xl font-bold text-foreground">AgriSense</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                <Link
                  to="/"
                  className={`text-muted-foreground hover:text-foreground transition-colors relative px-3 py-2 rounded-md ${location.pathname === '/' ? 'text-foreground font-semibold bg-primary/10' : ''}`}
                >
                  {navHome}
                  {location.pathname === '/' && (
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary" layoutId="activeTab" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                <Link
                  to="/upload-section"
                  className={`text-muted-foreground hover:text-foreground transition-colors relative px-3 py-2 rounded-md ${location.pathname === '/upload-section' ? 'text-foreground font-semibold bg-primary/10' : ''}`}
                >
                  {navScan}
                  {location.pathname === '/upload-section' && (
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary" layoutId="activeTab" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                <Link
                  to="/how-it-works"
                  className={`text-muted-foreground hover:text-foreground transition-colors relative px-3 py-2 rounded-md ${location.pathname === '/how-it-works' ? 'text-foreground font-semibold bg-primary/10' : ''}`}
                >
                  {navAbout}
                  {location.pathname === '/how-it-works' && (
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary" layoutId="activeTab" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                <Link
                  to="/mandi"
                  className={`text-muted-foreground hover:text-foreground transition-colors relative px-3 py-2 rounded-md ${location.pathname === '/mandi' ? 'text-foreground font-semibold bg-primary/10' : ''}`}
                >
                  {navMandi}
                  {location.pathname === '/mandi' && (
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary" layoutId="activeTab" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                <Link
                  to="/text-to-video-3d"
                  className={`text-muted-foreground hover:text-foreground transition-colors relative px-3 py-2 rounded-md ${location.pathname === '/text-to-video-3d' ? 'text-foreground font-semibold bg-primary/10' : ''}`}
                >
                  🎬 AI Video
                  {location.pathname === '/text-to-video-3d' && (
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary" layoutId="activeTab" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              </motion.div>

              {/* B2B Platform */}
              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                <Link
                  to="/agri-procure/login"
                  onClick={handleB2BClick}
                  className={`transition-colors relative px-3 py-2 rounded-md font-semibold ${
                    isAuthenticated
                      ? `text-green-600 hover:text-green-700 ${location.pathname.includes('/agri-procure') ? 'bg-green-100/50 text-green-700' : ''}`
                      : 'text-green-600/50 cursor-pointer'
                  }`}
                >
                  B2B Platform {!isAuthenticated && '🔒'}
                  {location.pathname.includes('/agri-procure') && isAuthenticated && (
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-green-600" layoutId="activeTab" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              </motion.div>
            </div>

            {/* 🌍 Multi Language Button — sirf button, div index.html mein hai */}
            <div className="relative">
              <button
                onClick={() => {
                  const el = document.getElementById("google_translate_element");
                  if (el) {
                    el.style.display =
                      el.style.display === "block" ? "none" : "block";
                  }
                }}
                className="px-3 py-2 rounded-md text-muted-foreground hover:text-foreground transition-colors"
              >
                🌍 Multi Language
              </button>
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-4">
              {loading ? (
                <div className="w-20 h-9 bg-muted animate-pulse rounded-md" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <User className="w-4 h-4" />
                      <span className="max-w-[120px] truncate">
                        {user.full_name || user.email?.split('@')[0]}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="text-muted-foreground text-sm">
                      {user.email}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer">
                      <LogOut className="w-4 h-4 mr-2" />
                      {signOutText}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">{loginText}</Link>
                  </Button>
                  <Button variant="default" asChild>
                    <Link to="/signup">{getStartedText}</Link>
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <motion.button
              className="md:hidden p-2 text-foreground"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              whileTap={{ scale: 0.9 }}
            >
              <AnimatePresence mode="wait">
                {isMenuOpen ? (
                  <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <X className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Menu className="w-6 h-6" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                className="md:hidden py-4 border-t border-border/50 overflow-hidden"
                variants={mobileMenuVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                <div className="flex flex-col gap-4">

                  <motion.div custom={0} variants={menuItemVariants} initial="hidden" animate="visible">
                    <Link to="/" className={`text-foreground py-2 px-3 block rounded-md transition-colors ${location.pathname === '/' ? 'font-semibold text-primary bg-primary/10' : ''}`} onClick={() => setIsMenuOpen(false)}>
                      {navHome}
                    </Link>
                  </motion.div>

                  <motion.div custom={1} variants={menuItemVariants} initial="hidden" animate="visible">
                    <Link to="/upload-section" className={`text-foreground py-2 px-3 block rounded-md transition-colors ${location.pathname === '/upload-section' ? 'font-semibold text-primary bg-primary/10' : ''}`} onClick={() => setIsMenuOpen(false)}>
                      {navScan}
                    </Link>
                  </motion.div>

                  <motion.div custom={2} variants={menuItemVariants} initial="hidden" animate="visible">
                    <Link to="/how-it-works" className={`text-foreground py-2 px-3 block rounded-md transition-colors ${location.pathname === '/how-it-works' ? 'font-semibold text-primary bg-primary/10' : ''}`} onClick={() => setIsMenuOpen(false)}>
                      {navAbout}
                    </Link>
                  </motion.div>

                  <motion.div custom={3} variants={menuItemVariants} initial="hidden" animate="visible">
                    <Link to="/mandi" className={`text-foreground py-2 px-3 block rounded-md transition-colors ${location.pathname === '/mandi' ? 'font-semibold text-primary bg-primary/10' : ''}`} onClick={() => setIsMenuOpen(false)}>
                      {navMandi}
                    </Link>
                  </motion.div>

                  <motion.div custom={4} variants={menuItemVariants} initial="hidden" animate="visible">
                    <Link to="/text-to-video-3d" className={`text-foreground py-2 px-3 block rounded-md transition-colors ${location.pathname === '/text-to-video-3d' ? 'font-semibold text-primary bg-primary/10' : ''}`} onClick={() => setIsMenuOpen(false)}>
                      🎬 AI Video
                    </Link>
                  </motion.div>

                  <motion.div custom={5} variants={menuItemVariants} initial="hidden" animate="visible">
                    <a href="https://financialservices.gov.in/beta/en/nabard-act" target="_blank" rel="noopener noreferrer" className="text-foreground py-2 px-3 block rounded-md transition-colors" onClick={() => setIsMenuOpen(false)}>
                      GOVT Support
                    </a>
                  </motion.div>

                  {/* B2B Platform mobile */}
                  <motion.div custom={6} variants={menuItemVariants} initial="hidden" animate="visible">
                    <Link
                      to="/agri-procure/login"
                      onClick={(e) => {
                        handleB2BClick(e);
                        if (isAuthenticated) setIsMenuOpen(false);
                      }}
                      className={`py-2 px-3 block rounded-md transition-colors font-semibold ${
                        isAuthenticated
                          ? `text-green-600 ${location.pathname.includes('/agri-procure') ? 'bg-green-100/50 text-green-700' : ''}`
                          : 'text-green-600/50'
                      }`}
                    >
                      🌾 B2B Platform {!isAuthenticated && '🔒'}
                    </Link>
                  </motion.div>

                  {/* 🌍 Multi Language — mobile mein bhi sirf button */}
                  <motion.div custom={7} variants={menuItemVariants} initial="hidden" animate="visible">
                    <button
                      onClick={() => {
                        const el = document.getElementById("google_translate_element");
                        if (el) {
                          el.style.display =
                            el.style.display === "block" ? "none" : "block";
                        }
                      }}
                      className="px-3 py-2 rounded-md text-muted-foreground hover:text-foreground transition-colors"
                    >
                      🌍 Multi Language
                    </button>
                  </motion.div>

                  <motion.div className="flex flex-col gap-2 pt-4 border-t border-border/50" custom={8} variants={menuItemVariants} initial="hidden" animate="visible">
                    {user ? (
                      <>
                        <div className="text-sm text-muted-foreground px-2 py-1">
                          {signedInAsText} {user.email}
                        </div>
                        <Button variant="destructive" onClick={handleSignOut} className="justify-start">
                          <LogOut className="w-4 h-4 mr-2" />
                          {signOutText}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="ghost" className="justify-start" asChild>
                          <Link to="/login">{loginText}</Link>
                        </Button>
                        <Button variant="default" asChild>
                          <Link to="/signup">{getStartedText}</Link>
                        </Button>
                      </>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>
    </>
  );
};

export default Navbar;