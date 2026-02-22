import React from 'react';
import { Navigate } from 'react-router-dom';

interface PrivateRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, requiredRole }) => {
  const token = localStorage.getItem('agri_procure_token');
  const userRole = localStorage.getItem('agri_procure_role');

  // Not logged in - redirect to login
  if (!token) {
    return <Navigate to="/agri-procure/login" replace />;
  }

  // Logged in but wrong role
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/agri-procure/register" replace />;
  }

  // Logged in with correct role - show content
  return <>{children}</>;
};

export default PrivateRoute;