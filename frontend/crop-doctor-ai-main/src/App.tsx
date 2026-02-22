import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import React, { useEffect } from "react";
import { requestNotificationPermission, listenForMessages } from "@/lib/firebase";

// ── Existing imports (unchanged) ──────────────────────────────────────────────
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import UploadSection from "./components/UploadSection";
import FeaturesSection from "./components/FeaturesSection";
import HowItWorksSection from "./components/HowItWorksSection";
import Mandi from "./components/MandiDashboard";
import PriceAlert from "./components/PriceAlerts";
import MarketComparison from "./components/MarketComparison";
import AgriProcureRouteGuard from "./components/AgriProcureRouteGuard";
import LoginPage from "./pages/agri-procure/LoginPage";
import RegistrationPage from "./pages/agri-procure/RegistrationPage";
import CompanyDashboard from "./pages/agri-procure/CompanyDashboard";
import FarmerDashboard from "./pages/agri-procure/FarmerDashboard";
import AdminDashboard from "./pages/agri-procure/AdminDashboard";

// ── New imports ───────────────────────────────────────────────────────────────
import ProtectedRoute from "./components/ProtectedRoute";
import ForgotPassword from "./pages/ForgotPassword";
import TextToVideo3D from "./pages/TextToVideo3D";

// ─────────────────────────────────────────────────────────────────────────────

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // ✅ STEP 1: Test backend health first
    fetch("http://127.0.0.1:5002/health")
      .then(res => res.json())
      .then(data => {
        console.log("✅ Backend connected:", data);
      })
      .catch(err => {
        console.error("❌ Backend not reachable:", err);
        console.warn("⚠️ Please start backend: python backend_Api.py");
      });

    // ✅ STEP 2: Request notification permission
    requestNotificationPermission().then(token => {
      if (token) {
        console.log("🔑 FCM Token:", token);

        // ✅ STEP 3: Send token to backend
        fetch("http://127.0.0.1:5002/save-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token })
        })
          .then(res => res.json())
          .then(data => {
            console.log("✅ Token saved to backend:", data);
          })
          .catch(err => {
            console.error("❌ Failed to save token:", err);
          });
      } else {
        console.warn("⚠️ Notification permission denied or not supported");
      }
    });

    // ✅ STEP 4: Listen for incoming messages
    listenForMessages();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                {/* ── Public Routes (unchanged) ──────────────────────────────── */}
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* ── NEW: Forgot Password ───────────────────────────────────── */}
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* ── Protected Routes — login ke bina kuch kaam nahi karega ── */}
                <Route path="/upload-section" element={<ProtectedRoute><UploadSection /></ProtectedRoute>} />
                <Route path="/features" element={<ProtectedRoute><FeaturesSection /></ProtectedRoute>} />
                <Route path="/how-it-works" element={<ProtectedRoute><HowItWorksSection /></ProtectedRoute>} />
                <Route path="/mandi" element={<ProtectedRoute><Mandi /></ProtectedRoute>} />
                <Route path="/price-alert" element={<ProtectedRoute><PriceAlert /></ProtectedRoute>} />
                <Route path="/market-comparison" element={<ProtectedRoute><MarketComparison /></ProtectedRoute>} />
                <Route path="/text-to-video-3d" element={<ProtectedRoute><TextToVideo3D /></ProtectedRoute>} />

                {/* ── Agri-Procure B2B Platform Routes (unchanged) ───────────── */}
                <Route path="/agri-procure/login" element={<LoginPage />} />
                <Route path="/agri-procure/register" element={<RegistrationPage />} />
                <Route element={<AgriProcureRouteGuard allowedRoles={["COMPANY"]} />}>
                  <Route path="/company/dashboard" element={<CompanyDashboard />} />
                </Route>
                <Route element={<AgriProcureRouteGuard allowedRoles={["FARMER"]} />}>
                  <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
                </Route>
                <Route element={<AgriProcureRouteGuard allowedRoles={["ADMIN"]} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                </Route>

                {/* ── Fallback (unchanged) ────────────────────────────────────── */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;