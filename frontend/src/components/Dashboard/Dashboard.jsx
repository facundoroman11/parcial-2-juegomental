import React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request, post } from "../../services/api.js";
import useToast from "../../hooks/useToast.js";
import StatCard from "../StatCard/StatCard.jsx";
import "./Dashboard.css";
const titleCase = (t) =>
  t.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
export default function Dashboard() {
  const [stats, setStats] = useState(null),
    [questions, setQuestions] = useState([]),
    [category, setCategory] = useState(""),
    [amount, setAmount] = useState(5),
    [loading, setLoading] = useState(true),
    toast = useToast(),
    navigate = useNavigate();
  useEffect(() => {
    Promise.all([request("/stats"), request("/questions")])
      .then(([s, q]) => {
        setStats(s);
        setQuestions(q.questions);
        if (q.questions.length) setCategory(q.questions[0].category);
      })
      .catch((e) => toast(e.message))
      .finally(() => setLoading(false));
  }, []);
  async function start(e) {
    e.preventDefault();
    try {
      const game = await request(
        "/games/start",
        post({ category, amount: Number(amount) }),
      );
      navigate("/app/game", { state: game });
    } catch (error) {
      toast(error.message);
    }
  }
  async function filterStats(e) {
    try {
      const c = e.target.value;
      setStats(
        await request(
          "/stats" + (c ? "?category=" + encodeURIComponent(c) : ""),
        ),
      );
    } catch (error) {
      toast(error.message);
    }
  }
  const categories = [...new Set(questions.map((q) => q.category))];
  if (loading)
    return <div className="loading-page">Cargando tus estadísticas…</div>;
  return (
    <div className="dashboard">
      <section className="dashboard-heading">
        <div>
          <p className="eyebrow">TU PROGRESO</p>
          <h2>Tus estadísticas</h2>
        </div>
        <label>
          Rendimiento
          <select onChange={filterStats}>
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {titleCase(c)}
              </option>
            ))}
          </select>
        </label>
      </section>
      <div className="stats-grid">
        {[
          [stats?.games ?? 0, "Partidas"],
          [stats?.total ?? 0, "Preguntas"],
          [(stats?.percent ?? 0) + "%", "Aciertos"],
          [stats?.highScore ?? 0, "Récord"],
          [stats?.bestStreak ?? 0, "Mejor racha"],
        ].map(([value, label]) => (
          <StatCard key={label} value={value} label={label} />
        ))}
      </div>
      <section className="panel">
        <p className="eyebrow">NUEVO DESAFÍO</p>
        <h2>Comenzar partida</h2>
        <form className="start-form" onSubmit={start}>
          <label>
            Categoría
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {titleCase(c)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cantidad de preguntas
            <select value={amount} onChange={(e) => setAmount(e.target.value)}>
              <option value="5">5 preguntas</option>
              <option value="10">10 preguntas</option>
            </select>
          </label>
          <button disabled={!categories.length}>Empezar a jugar</button>
        </form>
      </section>
      <nav className="dashboard-links">
        <Link to="/app/history">Ver historial →</Link>
        <Link to="/app/ranking">Ver ranking →</Link>
      </nav>
    </div>
  );
}
