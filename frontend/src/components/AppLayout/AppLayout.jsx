import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../Header/Header.jsx";
import "./AppLayout.css";
export default function AppLayout() {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-content">
        <Outlet />
      </main>
      <footer className="app-footer">
        Desafío Mental · Plataformas de Desarrollo
      </footer>
    </div>
  );
}
