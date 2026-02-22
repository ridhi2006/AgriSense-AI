import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf, Mail, Lock, User, AlertCircle, CheckCircle, Phone } from 'lucide-react';
import { z } from 'zod';

const signupSchema = z.object({
  fullName: z.string().trim().min(2, { message: "Name must be at least 2 characters" }).max(100),
  email: z.string().trim().email({ message: "Invalid email address" }).max(255),
  mobile: z.string().regex(/^[6-9]\d{9}$/, { message: "Invalid mobile number (must be 10 digits starting with 6-9)" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }).max(72),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const Signup = () => {
  const createAccountText = 'Create Account';
  const joinText = 'Join thousands of farmers using AI';
  const fullNameLabel = 'Full Name';
  const emailLabel = 'Email';
  const mobileLabel = 'Mobile Number';
  const passwordLabel = 'Password';
  const confirmPasswordLabel = 'Confirm Password';
  const namePlaceholder = 'John Farmer';
  const emailPlaceholder = 'farmer@example.com';
  const mobilePlaceholder = '9876543210';
  const smsNote = '📱 SMS alerts will be sent to this number';
  const creatingAccountText = 'Creating account...';
  const accountCreatedText = 'Account created! Redirecting...';
  const alreadyHaveText = 'Already have an account?';
  const signInText = 'Sign in';
  const backHomeText = '← Back to Home';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const errorText = error;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validate input
    const validation = signupSchema.safeParse({ fullName, email, mobile, password, confirmPassword });
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error: signUpError } = await signUp(email, password, fullName, mobile);
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/'), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Floating agricultural elements - increased quantity */}
        <div className="absolute top-10 left-10 text-4xl opacity-20 animate-float-crop-1">🌾</div>
        <div className="absolute top-20 right-20 text-5xl opacity-15 animate-float-crop-2">🌻</div>
        <div className="absolute bottom-20 left-1/4 text-3xl opacity-25 animate-float-crop-3">🌱</div>
        <div className="absolute bottom-32 right-1/3 text-4xl opacity-20 animate-float-crop-1" style={{ animationDelay: '2s' }}>🌿</div>
        <div className="absolute top-1/3 right-10 text-3xl opacity-15 animate-float-crop-2" style={{ animationDelay: '1s' }}>🍃</div>
        <div className="absolute top-1/2 left-10 text-5xl opacity-10 animate-float-crop-3" style={{ animationDelay: '3s' }}>🌾</div>
        <div className="absolute top-2/3 right-1/4 text-3xl opacity-20 animate-float-crop-1" style={{ animationDelay: '4s' }}>🌻</div>
        <div className="absolute top-40 left-1/3 text-4xl opacity-18 animate-float-crop-2" style={{ animationDelay: '1.5s' }}>🌿</div>
        <div className="absolute bottom-40 right-16 text-3xl opacity-22 animate-float-crop-3" style={{ animationDelay: '2.5s' }}>🌱</div>
        <div className="absolute top-60 right-1/3 text-5xl opacity-12 animate-float-crop-1" style={{ animationDelay: '0.5s' }}>🍃</div>
        <div className="absolute bottom-60 left-20 text-4xl opacity-17 animate-float-crop-2" style={{ animationDelay: '3.5s' }}>🌾</div>
        <div className="absolute top-1/4 left-1/2 text-3xl opacity-20 animate-float-crop-3" style={{ animationDelay: '4s' }}>🌻</div>
        <div className="absolute bottom-1/4 right-1/2 text-4xl opacity-15 animate-float-crop-1" style={{ animationDelay: '1.2s' }}>🌿</div>
        <div className="absolute top-32 right-1/4 text-5xl opacity-13 animate-float-crop-2" style={{ animationDelay: '2.8s' }}>🌱</div>
        <div className="absolute bottom-48 left-1/3 text-3xl opacity-19 animate-float-crop-3" style={{ animationDelay: '0.8s' }}>🍃</div>
        <div className="absolute top-3/4 right-20 text-4xl opacity-16 animate-float-crop-1" style={{ animationDelay: '3.2s' }}>🌾</div>
        <div className="absolute bottom-1/3 left-16 text-5xl opacity-14 animate-float-crop-2" style={{ animationDelay: '4.5s' }}>🌻</div>
        <div className="absolute top-52 left-40 text-3xl opacity-21 animate-float-crop-3" style={{ animationDelay: '1.8s' }}>🌿</div>
        <div className="absolute bottom-52 right-40 text-4xl opacity-18 animate-float-crop-1" style={{ animationDelay: '2.2s' }}>🌱</div>
        <div className="absolute top-44 left-24 text-5xl opacity-12 animate-float-crop-2" style={{ animationDelay: '3.8s' }}>🍃</div>
        <div className="absolute bottom-44 right-24 text-3xl opacity-17 animate-float-crop-3" style={{ animationDelay: '0.3s' }}>🌾</div>
        <div className="absolute top-56 right-32 text-4xl opacity-19 animate-float-crop-1" style={{ animationDelay: '2.1s' }}>🌻</div>
        <div className="absolute bottom-56 left-32 text-5xl opacity-13 animate-float-crop-2" style={{ animationDelay: '4.2s' }}>🌿</div>
        <div className="absolute top-1/5 left-1/5 text-3xl opacity-16 animate-float-crop-3" style={{ animationDelay: '1.4s' }}>🌱</div>
        <div className="absolute bottom-1/5 right-1/5 text-4xl opacity-20 animate-float-crop-1" style={{ animationDelay: '3.6s' }}>🍃</div>

        {/* Animated gradient orbs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-500/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo - slides in from top with bounce */}
        <div className="text-center mb-8 animate-slide-down-bounce">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 animate-bounce-gentle">
              <Leaf className="w-7 h-7 text-primary-foreground animate-leaf-grow" />
            </div>
            <span className="text-2xl font-bold text-foreground transition-all duration-300 group-hover:text-primary">AgriSense</span>
          </Link>
          <h1 className="mt-6 text-3xl font-bold text-foreground animate-fade-in-scale">{createAccountText}</h1>
          <p className="mt-2 text-muted-foreground animate-fade-in-scale-delay">{joinText}</p>
        </div>

        {/* Signup Form - zooms in with rotation */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-lg animate-zoom-rotate hover:shadow-2xl transition-all duration-500 hover:border-primary/50">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm animate-shake-bounce">
                <AlertCircle className="w-4 h-4 flex-shrink-0 animate-pulse-fast" />
                <span>{errorText}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 bg-primary/10 border border-primary/30 rounded-lg text-primary text-sm animate-success-pop">
                <CheckCircle className="w-4 h-4 flex-shrink-0 animate-check-bounce" />
                <span>{accountCreatedText}</span>
              </div>
            )}

            <div className="space-y-2 animate-slide-right-wave" style={{ animationDelay: '0.1s' }}>
              <Label htmlFor="fullName">{fullNameLabel}</Label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder={namePlaceholder}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105 focus:rotate-1"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 animate-slide-left-wave" style={{ animationDelay: '0.2s' }}>
              <Label htmlFor="email">{emailLabel}</Label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110" />
                <Input
                  id="email"
                  type="email"
                  placeholder={emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105 focus:rotate-1"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 animate-slide-right-wave" style={{ animationDelay: '0.3s' }}>
              <Label htmlFor="mobile">{mobileLabel}</Label>
              <div className="relative group">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110 group-hover:rotate-12" />
                <Input
                  id="mobile"
                  type="tel"
                  placeholder={mobilePlaceholder}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105 focus:rotate-1"
                  maxLength={10}
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground animate-fade-in">
                {smsNote}
              </p>
            </div>

            <div className="space-y-2 animate-slide-left-wave" style={{ animationDelay: '0.4s' }}>
              <Label htmlFor="password">{passwordLabel}</Label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110 group-hover:rotate-12" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105 focus:rotate-1"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 animate-slide-right-wave" style={{ animationDelay: '0.5s' }}>
              <Label htmlFor="confirmPassword">{confirmPasswordLabel}</Label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110 group-hover:rotate-12" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 transition-all duration-300 hover:border-primary/50 focus:scale-105 focus:rotate-1"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full animate-slide-up-pop transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 active:scale-95"
              size="lg"
              disabled={loading || success}
              style={{ animationDelay: '0.6s' }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-grow">🌱</span>
                  {creatingAccountText}
                </span>
              ) : (
                createAccountText
              )}
            </Button>
          </form>

          <div className="mt-6 text-center animate-fade-in" style={{ animationDelay: '0.7s' }}>
            <p className="text-muted-foreground">
              {alreadyHaveText}{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline transition-all duration-300 hover:text-primary/80 inline-block hover:scale-110">
                {signInText}
              </Link>
            </p>
          </div>
        </div>

        {/* Back to home - fades in last */}
        <div className="mt-6 text-center animate-fade-in" style={{ animationDelay: '0.8s' }}>
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-all duration-300 inline-block hover:scale-110 hover:-translate-x-2">
            {backHomeText}
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes float-crop-1 {
          0%, 100% {
            transform: translateY(0) translateX(0) rotate(0deg);
          }
          25% {
            transform: translateY(-25px) translateX(15px) rotate(8deg);
          }
          50% {
            transform: translateY(-15px) translateX(-15px) rotate(-8deg);
          }
          75% {
            transform: translateY(-35px) translateX(20px) rotate(12deg);
          }
        }

        @keyframes float-crop-2 {
          0%, 100% {
            transform: translateY(0) translateX(0) rotate(0deg) scale(1);
          }
          33% {
            transform: translateY(-30px) translateX(-20px) rotate(-10deg) scale(1.1);
          }
          66% {
            transform: translateY(-20px) translateX(25px) rotate(10deg) scale(0.9);
          }
        }

        @keyframes float-crop-3 {
          0%, 100% {
            transform: translateY(0) translateX(0) rotate(0deg);
          }
          50% {
            transform: translateY(-40px) translateX(-25px) rotate(-15deg);
          }
        }

        @keyframes slide-down-bounce {
          0% {
            opacity: 0;
            transform: translateY(-60px);
          }
          60% {
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-scale {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes zoom-rotate {
          0% {
            opacity: 0;
            transform: scale(0.7) rotate(-5deg);
          }
          70% {
            transform: scale(1.05) rotate(2deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(0deg);
          }
        }

        @keyframes slide-right-wave {
          0% {
            opacity: 0;
            transform: translateX(-60px) translateY(10px);
          }
          60% {
            transform: translateX(5px) translateY(-3px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(0);
          }
        }

        @keyframes slide-left-wave {
          0% {
            opacity: 0;
            transform: translateX(60px) translateY(10px);
          }
          60% {
            transform: translateX(-5px) translateY(-3px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(0);
          }
        }

        @keyframes slide-up-pop {
          0% {
            opacity: 0;
            transform: translateY(50px) scale(0.9);
          }
          60% {
            transform: translateY(-8px) scale(1.05);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes shake-bounce {
          0%, 100% {
            transform: translateX(0) translateY(0);
          }
          10%, 30%, 50%, 70%, 90% {
            transform: translateX(-10px) translateY(-5px);
          }
          20%, 40%, 60%, 80% {
            transform: translateX(10px) translateY(-5px);
          }
        }

        @keyframes success-pop {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes check-bounce {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.3);
          }
        }

        @keyframes pulse-fast {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.4;
          }
        }

        @keyframes bounce-gentle {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes leaf-grow {
          0%, 100% {
            transform: scale(1) rotate(0deg);
          }
          50% {
            transform: scale(1.1) rotate(5deg);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.05;
            transform: scale(1);
          }
          50% {
            opacity: 0.1;
            transform: scale(1.1);
          }
        }

        @keyframes grow {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.3);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-float-crop-1 {
          animation: float-crop-1 9s ease-in-out infinite;
        }

        .animate-float-crop-2 {
          animation: float-crop-2 11s ease-in-out infinite;
        }

        .animate-float-crop-3 {
          animation: float-crop-3 8s ease-in-out infinite;
        }

        .animate-slide-down-bounce {
          animation: slide-down-bounce 0.9s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .animate-fade-in-scale {
          animation: fade-in-scale 0.8s ease-out 0.2s backwards;
        }

        .animate-fade-in-scale-delay {
          animation: fade-in-scale 0.8s ease-out 0.4s backwards;
        }

        .animate-zoom-rotate {
          animation: zoom-rotate 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55) 0.3s backwards;
        }

        .animate-slide-right-wave {
          animation: slide-right-wave 0.7s cubic-bezier(0.68, -0.55, 0.265, 1.55) backwards;
        }

        .animate-slide-left-wave {
          animation: slide-left-wave 0.7s cubic-bezier(0.68, -0.55, 0.265, 1.55) backwards;
        }

        .animate-slide-up-pop {
          animation: slide-up-pop 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55) backwards;
        }

        .animate-shake-bounce {
          animation: shake-bounce 0.7s ease-in-out;
        }

        .animate-success-pop {
          animation: success-pop 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .animate-check-bounce {
          animation: check-bounce 0.8s ease-in-out infinite;
        }

        .animate-pulse-fast {
          animation: pulse-fast 1s ease-in-out infinite;
        }

        .animate-bounce-gentle {
          animation: bounce-gentle 2s ease-in-out infinite;
        }

        .animate-leaf-grow {
          animation: leaf-grow 3s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-grow {
          display: inline-block;
          animation: grow 1.5s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out backwards;
        }
      `}</style>
    </div>
  );
};

export default Signup;