import React from "react";
import { Navigate, Outlet } from "react-router-dom";

type AgriRole = "COMPANY" | "FARMER";

interface AgriProcureRouteGuardProps {
  allowedRoles?: AgriRole[];
}

const getStoredRole = (): AgriRole | null => {
  const role = localStorage.getItem("agri_procure_role");
  if (!role) {
    return null;
  }
  return role as AgriRole;
};

const AgriProcureRouteGuard: React.FC<AgriProcureRouteGuardProps> = ({
  allowedRoles,
}) => {
  const token = localStorage.getItem("agri_procure_token");
  const role = getStoredRole();

  if (!token || !role) {
    return <Navigate to="/agri-procure/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/agri-procure/login" replace />;
  }

  return <Outlet />;
};

export default AgriProcureRouteGuard;