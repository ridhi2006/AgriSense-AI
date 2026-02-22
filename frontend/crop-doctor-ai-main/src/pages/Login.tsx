import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf, Mail, Lock, AlertCircle } from 'lucide-react';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

const Login = () => {
  const welcomeText      = 'Welcome Back';
  const subText          = 'Sign in to your account';
  const emailLabel       = 'Email';
  const passwordLabel    = 'Password';
  const emailPlaceholder = 'farmer@example.com';
  const signInText       = 'Sign In';
  const signingInText    = 'Signing in...';
  const noAccountText    = "Don't have an account?";
  const signUpText       = 'Sign up';
  const backHomeText     = '← Back to Home';
  const forgotText       = 'Forgot password?';

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { signIn }  = useAuth();
  const navigate    = useNavigate();
  const location    = useLocation();

  const errorText = error;

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error: signInError } = await signIn(email, password);
    setLoading(false);

    if (signInError) {
      const code = (signInError as any).code;
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setError('Invalid email or password. Please try again.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later or reset your password.');
      } else {
        setError(signInError.message);
      }
    } else {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 text-4xl opacity-20 animate-float-leaf-1">🌿</div>
        <div className="absolute top-20 right-20 text-5xl opacity-15 animate-float-leaf-2">🍃</div>
        <div className="absolute bottom-20 left-1/4 text-3xl opacity-25 animate-float-leaf-3">🌱</div>
        <div className="absolute bottom-32 right-1/3 text-4xl opacity-20 animate-float-leaf-1" style={{ animationDelay: '2s' }}>🌾</div>
        <div className="absolute top-1/3 right-10 text-3xl opacity-15 animate-float-leaf-2" style={{ animationDelay: '1s' }}>🌿</div>
        <div className="absolute top-1/2 left-10 text-5xl opacity-10 animate-float-leaf-3" style={{ animationDelay: '3s' }}>🍂</div>
        <div className="absolute top-40 left-1/3 text-4xl opacity-18 animate-float-leaf-1" style={{ animationDelay: '1.5s' }}>🌿</div>
        <div className="absolute bottom-40 right-20 text-3xl opacity-22 animate-float-leaf-2" style={{ animationDelay: '2.5s' }}>🌱</div>
        <div className="absolute top-60 right-1/4 text-5xl opacity-12 animate-float-leaf-3" style={{ animationDelay: '0.5s' }}>🍃</div>
        <div className="absolute bottom-60 left-20 text-4xl opacity-17 animate-float-leaf-1" style={{ animationDelay: '3.5s' }}>🌾</div>
        <div className="absolute top-1/4 left-1/2 text-3xl opacity-20 animate-float-leaf-2" style={{ animationDelay: '4s' }}>🌿</div>
        <div className="absolute bottom-1/4 right-1/2 text-4xl opacity-15 animate-float-leaf-3" style={{ animationDelay: '1.2s' }}>🍂</div>
        <div className="absolute top-32 right-1/3 text-5xl opacity-13 animate-float-leaf-1" style={{ animationDelay: '2.8s' }}>🌱</div>
        <div className="absolute bottom-48 left-1/4 text-3xl opacity-19 animate-float-leaf-2" style={{ animationDelay: '0.8s' }}>🍃</div>
        <div className="absolute top-2/3 right-16 text-4xl opacity-16 animate-float-leaf-3" style={{ animationDelay: '3.2s' }}>🌿</div>
        <div className="absolute bottom-1/3 left-16 text-5xl opacity-14 animate-float-leaf-1" style={{ animationDelay: '4.5s' }}>🌾</div>
        <div className="absolute top-52 left-40 text-3xl opacity-21 animate-float-leaf-2" style={{ animationDelay: '1.8s' }}>🍂</div>
        <div className="absolute bottom-52 right-40 text-4xl opacity-18 animate-float-leaf-3" style={{ animationDelay: '2.2s' }}>🌱</div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-500/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8 animate-slide-down">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 animate-bounce-gentle">
              <Leaf className="w-7 h-7 text-primary-foreground animate-leaf-wiggle" />
            </div>
            <span className="text-2xl font-bold text-foreground transition-all duration-300 group-hover:text-primary">AgriSense</span>
          </Link>
          <h1 className="mt-6 text-3xl font-bold text-foreground animate-fade-in-up">{welcomeText}</h1>
          <p className="mt-2 text-muted-foreground animate-fade-in-up-delay">{subText}</p>
        </div>

        {/* Form card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-lg animate-zoom-bounce hover:shadow-2xl transition-all duration-500 hover:border-primary/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm animate-shake-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0 animate-spin-once" />
                <span>{errorText}</span>
              </div>
            )}

            {/* Email */}
            <div className="space-y-2 animate-slide-right" style={{ animationDelay: '0.1s' }}>
              <Label htmlFor="email">{emailLabel}</Label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110" />
                <Input
                  id="email"
                  type="email"
                  placeholder={emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105"
                  required
                />
              </div>
            </div>

            {/* Password + Forgot Password link */}
            <div className="space-y-2 animate-slide-left" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{passwordLabel}</Label>
                {/* ── NEW: Forgot Password ── */}
                <Link
                  to="/forgot-password"
                  className="text-xs text-primary hover:underline transition-all duration-200 hover:text-primary/80 inline-block hover:scale-105"
                >
                  {forgotText}
                </Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110 group-hover:rotate-12" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full animate-slide-up-bounce transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 active:scale-95"
              size="lg"
              disabled={loading}
              style={{ animationDelay: '0.3s' }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin-slow">🌱</span>
                  {signingInText}
                </span>
              ) : (
                signInText
              )}
            </Button>
          </form>

          <div className="mt-6 text-center animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <p className="text-muted-foreground">
              {noAccountText}{' '}
              <Link to="/signup" className="text-primary font-semibold hover:underline transition-all duration-300 hover:text-primary/80 inline-block hover:scale-110">
                {signUpText}
              </Link>
            </p>
          </div>
        </div>

        {/* Back to home */}
        <div className="mt-6 text-center animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-all duration-300 inline-block hover:scale-110 hover:-translate-x-2">
            {backHomeText}
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes float-leaf-1 {
          0%, 100% { transform: translateY(0) translateX(0) rotate(0deg); }
          25% { transform: translateY(-20px) translateX(10px) rotate(5deg); }
          50% { transform: translateY(-10px) translateX(-10px) rotate(-5deg); }
          75% { transform: translateY(-30px) translateX(15px) rotate(10deg); }
        }
        @keyframes float-leaf-2 {
          0%, 100% { transform: translateY(0) translateX(0) rotate(0deg); }
          33% { transform: translateY(-25px) translateX(-15px) rotate(-8deg); }
          66% { transform: translateY(-15px) translateX(20px) rotate(8deg); }
        }
        @keyframes float-leaf-3 {
          0%, 100% { transform: translateY(0) translateX(0) rotate(0deg); }
          50% { transform: translateY(-35px) translateX(-20px) rotate(-12deg); }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-50px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes zoom-bounce {
          0% { opacity: 0; transform: scale(0.8); }
          60% { transform: scale(1.05); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes slide-right {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-left {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-up-bounce {
          0% { opacity: 0; transform: translateY(40px); }
          60% { transform: translateY(-5px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake-in {
          0%,100% { transform: translateX(0); }
          10%,30%,50%,70%,90% { transform: translateX(-8px); }
          20%,40%,60%,80% { transform: translateX(8px); }
        }
        @keyframes spin-once { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes bounce-gentle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes leaf-wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-5deg); }
          75% { transform: rotate(5deg); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.05; transform: scale(1); }
          50% { opacity: 0.1; transform: scale(1.1); }
        }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-float-leaf-1 { animation: float-leaf-1 8s ease-in-out infinite; }
        .animate-float-leaf-2 { animation: float-leaf-2 10s ease-in-out infinite; }
        .animate-float-leaf-3 { animation: float-leaf-3 7s ease-in-out infinite; }
        .animate-slide-down { animation: slide-down 0.8s cubic-bezier(0.68,-0.55,0.265,1.55); }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out 0.2s backwards; }
        .animate-fade-in-up-delay { animation: fade-in-up 0.8s ease-out 0.4s backwards; }
        .animate-zoom-bounce { animation: zoom-bounce 0.7s cubic-bezier(0.68,-0.55,0.265,1.55) 0.3s backwards; }
        .animate-slide-right { animation: slide-right 0.6s ease-out backwards; }
        .animate-slide-left { animation: slide-left 0.6s ease-out backwards; }
        .animate-slide-up-bounce { animation: slide-up-bounce 0.7s cubic-bezier(0.68,-0.55,0.265,1.55) backwards; }
        .animate-shake-in { animation: shake-in 0.6s ease-in-out; }
        .animate-spin-once { animation: spin-once 0.6s ease-in-out; }
        .animate-bounce-gentle { animation: bounce-gentle 2s ease-in-out infinite; }
        .animate-leaf-wiggle { animation: leaf-wiggle 3s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animate-spin-slow { display: inline-block; animation: spin-slow 2s linear infinite; }
        .animate-fade-in { animation: fade-in 0.8s ease-out backwards; }
      `}</style>
    </div>
  );
};

export default Login;