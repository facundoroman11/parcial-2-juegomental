import React from "react";
import { useEffect, useState } from "react";
import { request } from "../../services/api.js";
import useToast from "../../hooks/useToast.js";
import "./History.css";
const titleCase = (t) =>
  t.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
export default function History() {
  const [games, setGames] = useState([]),
    [categories, setCategories] = useState([]),
    [category, setCategory] = useState(""),
    [status, setStatus] = useState(""),
    [loading, setLoading] = useState(true),
    toast = useToast();
  useEffect(() => {
    request("/questions")
      .then((d) =>
        setCategories([...new Set(d.questions.map((q) => q.category))]),
      )
      .catch((e) => toast(e.message));
  }, []);
  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (status) p.set("status", status);
    request("/games?" + p.toString())
      .then((d) => setGames(d.games))
      .catch((e) => toast(e.message))
      .finally(() => setLoading(false));
  }, [category, status]);
  return (
    <section className="history panel">
      <p className="eyebrow">TUS PARTIDAS</p>
      <h2>Historial</h2>
      <div className="history-filters">
        <label>
          Categoría
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {titleCase(c)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Estado
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos</option>
            <option value="completed">Completada</option>
            <option value="abandoned">Abandonada</option>
          </select>
        </label>
      </div>
      {loading ? (
        <p>Cargando historial…</p>
      ) : games.length ? (
        <ul className="history-list">
          {games.map((g) => (
            <li key={g.id}>
              <div>
                <b>{titleCase(g.category)}</b>
                <span>
                  {g.status === "completed" ? "Completada" : "Abandonada"}
                </span>
              </div>
              <strong>{g.score} pts</strong>
              <small>
                {g.correct}/{g.total} correctas ·{" "}
                {new Date(g.finishedAt).toLocaleString()}
              </small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">No hay partidas para esos filtros.</p>
      )}
    </section>
  );
}
