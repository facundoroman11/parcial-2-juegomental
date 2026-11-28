import React from "react";
import { useEffect, useState } from "react";
import { request } from "../../services/api.js";
import useToast from "../../hooks/useToast.js";
import "./Ranking.css";
const titleCase = (t) =>
  t.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
export default function Ranking() {
  const [ranking, setRanking] = useState([]),
    [loading, setLoading] = useState(true),
    toast = useToast();
  useEffect(() => {
    request("/ranking")
      .then((d) => setRanking(d.ranking))
      .catch((e) => toast(e.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <section className="ranking panel">
      <p className="eyebrow">LOS MEJORES RESULTADOS</p>
      <h2>Ranking general</h2>
      {loading ? (
        <p>Cargando ranking…</p>
      ) : ranking.length ? (
        <ol className="ranking-list">
          {ranking.map((g, i) => (
            <li key={g.id}>
              <span className="rank-number">{i + 1}</span>
              <div className="rank-player">
                <b>{g.username}</b>
                <small>
                  {titleCase(g.category)} · {g.duration}s
                </small>
              </div>
              <strong>{g.score} pts</strong>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-state">Todavía no hay partidas completadas.</p>
      )}
    </section>
  );
}
