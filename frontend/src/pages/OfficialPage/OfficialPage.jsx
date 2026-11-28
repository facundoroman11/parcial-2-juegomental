import React from "react";
import { Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import "./OfficialPage.css";
export default function OfficialPage() {
  const { user } = useAuth();
  return (
    <div className="official-page">
      <div className="official-welcome">
        <p className="eyebrow">ÁREA DE JUEGO</p>
        <h1>¡Hola, {user?.username}!</h1>
        <p>Elegí una sección y seguí superándote.</p>
      </div>
      <Outlet />
    </div>
  );
}
