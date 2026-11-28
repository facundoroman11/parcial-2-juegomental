import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
export default function ProtectedRoute({ adminOnly = false, children }) {
  const { user, loading } = useAuth(),
    location = useLocation();
  if (loading) return <div className="loading-page">Cargando tu sesión…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/app" replace />;
  return children || <Outlet />;
}
