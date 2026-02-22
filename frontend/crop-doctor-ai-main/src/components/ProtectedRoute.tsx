import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * ProtectedRoute — jab tak user logged in nahi hai,
 * koi bhi page/button/feature kaam nahi karega.
 * User ko /login par redirect kar dega.
 */
const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Auth check hone tak loading spinner dikhao
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <span className="text-5xl animate-spin-slow">🌱</span>
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
        <style>{`
          @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .animate-spin-slow {
            display: inline-block;
            animation: spin-slow 2s linear infinite;
          }
        `}</style>
      </div>
    );
  }

  // Not authenticated → redirect to login, current path save karo
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated → render the actual page
  return <>{children}</>;
};

export default ProtectedRoute;