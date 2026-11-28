import React from "react";
import { Link, Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import "./LandingPage.css";
export default function LandingPage() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page">Cargando…</div>;
  if (user) return <Navigate to="/app" replace />;
  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="landing-brain">🧠</div>
        <p className="eyebrow">Poné a prueba tus conocimientos</p>
        <h1>Desafío Mental</h1>
        <p className="landing-lead">
          Respondé preguntas, sumá puntos y superate partida tras partida.
        </p>
        <Link className="landing-cta" to="/login">
          Jugar ahora
        </Link>
        <p className="landing-register">
          ¿Todavía no tenés cuenta?{" "}
          <Link to="/login?mode=register">Registrate gratis</Link>
        </p>
      </section>
      <section className="landing-features">
        <article>
          <span>🎯</span>
          <b>Elegí tu desafío</b>
          <p>Cuatro categorías y partidas de 5 o 10 preguntas.</p>
        </article>
        <article>
          <span>⏱️</span>
          <b>Respondé a tiempo</b>
          <p>Tenés 15 segundos para cada respuesta.</p>
        </article>
        <article>
          <span>🏆</span>
          <b>Sumá puntos</b>
          <p>Guardá tus resultados y seguí mejorando.</p>
        </article>
      </section>
    </main>
  );
}
