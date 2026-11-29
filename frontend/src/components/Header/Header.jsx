import React from "react";
import { Link, NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import "./Header.css";
export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="app-header">
      <Link className="brand" to="/app">
        🧠{" "}
        <span>
          Desafío Mental<small>TRIVIA DE FÚTBOL</small>
        </span>
      </Link>
      <nav>
        <NavLink to="/app">Inicio</NavLink>
        <NavLink to="/app/history">Historial</NavLink>
        <NavLink to="/app/ranking">Ranking</NavLink>
        {user?.role === "admin" && <NavLink to="/app/admin">Preguntas</NavLink>}
      </nav>
      <div className="account">
        Hola, <b>{user?.username}</b>
        <button className="button-quiet" onClick={logout}>
          Salir
        </button>
      </div>
    </header>
  );
}
