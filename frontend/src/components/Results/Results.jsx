import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import StatCard from "../StatCard/StatCard.jsx";
import "./Results.css";
export default function Results() {
  const result = useLocation().state?.result;
  if (!result) return <Navigate to="/app" replace />;
  const percent = result.total
      ? Math.round((result.correct / result.total) * 100)
      : 0,
    message =
      percent === 100
        ? "¡Partida perfecta!"
        : percent >= 70
          ? "¡Excelente desempeño!"
          : percent >= 40
            ? "Vas por buen camino"
            : "Seguí practicando, cada partida suma";
  return (
    <section className="results panel">
      <div className="results-trophy">🏆</div>
      <p className="eyebrow">PARTIDA FINALIZADA</p>
      <h2>{message}</h2>
      <div className="results-score">
        <span>Puntaje total</span>
        <b>{result.score}</b>
      </div>
      <div className="stats-grid">
        {[
          [result.correct, "Correctas"],
          [result.incorrect, "Incorrectas"],
          [percent + "%", "Aciertos"],
          [result.bestStreak, "Mejor racha"],
        ].map(([value, label]) => (
          <StatCard key={label} value={value} label={label} />
        ))}
      </div>
      <p className="results-detail">
        {result.category.replaceAll("_", " ")} · {result.duration} segundos
      </p>
      <Link className="results-button" to="/app">
        Volver al menú
      </Link>
    </section>
  );
}
