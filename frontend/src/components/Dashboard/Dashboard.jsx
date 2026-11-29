
import React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request, post } from "../../services/api.js";
import useToast from "../../hooks/useToast.js";
import StatCard from "../StatCard/StatCard.jsx";
import "./Dashboard.css";

const titleCase = (text) =>
  text.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [category, setCategory] = useState("");
  const [statsCategory, setStatsCategory] = useState("");
  const [amount, setAmount] = useState(5);
  const [activeGame, setActiveGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [statsData, questionsData, activeData] = await Promise.all([
          request("/stats"),
          request("/questions"),
          request("/games/active"),
        ]);

        if (cancelled) return;

        setStats(statsData);
        setQuestions(questionsData.questions);
        setActiveGame(activeData.game);

        if (questionsData.questions.length) {
          setCategory(questionsData.questions[0].category);
        }
      } catch (error) {
        if (!cancelled) toast(error.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  async function start(e) {
    e.preventDefault();

    if (starting || activeGame || !category) return;

    setStarting(true);

    try {
      await request(
        "/games/start",
        post({ category, amount: Number(amount) })
      );

      navigate("/app/game");
    } catch (error) {
      toast(error.message);
    } finally {
      setStarting(false);
    }
  }

  function resumeGame() {
    navigate("/app/game");
  }

  async function filterStats(e) {
    const selectedCategory = e.target.value;

    setStatsCategory(selectedCategory);

    try {
      const data = await request(
        "/stats" +
          (selectedCategory
            ? "?category=" + encodeURIComponent(selectedCategory)
            : "")
      );

      setStats(data);
    } catch (error) {
      toast(error.message);
    }
  }

  const categories = [
    ...new Set(questions.map((question) => question.category)),
  ];

  if (loading) {
    return (
      <div className="loading-page">
        Cargando tus estadísticas…
      </div>
    );
  }

  return (
    <div className="dashboard">
      <section className="dashboard-heading">
        <div>
          <p className="eyebrow">TU PROGRESO</p>
          <h2>Tus estadísticas</h2>
        </div>

        <label>
          Rendimiento
          <select value={statsCategory} onChange={filterStats}>
            <option value="">Todas las categorías</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {titleCase(item)}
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

      {activeGame ? (
        <section className="panel">
          <p className="eyebrow">PARTIDA EN CURSO</p>
          <h2>¡Tenés una partida pendiente!</h2>

          <p>Categoría: {titleCase(activeGame.category)}</p>

          <p>
            Pregunta {activeGame.currentIndex + 1} de{" "}
            {activeGame.questions.length}
          </p>

          <button type="button" onClick={resumeGame}>
            Continuar partida
          </button>
        </section>
      ) : (
        <section className="panel">
          <p className="eyebrow">NUEVO DESAFÍO</p>
          <h2>Comenzar partida</h2>

          {categories.length > 0 ? (
            <form className="start-form" onSubmit={start}>
              <label>
                Categoría
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {titleCase(item)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Cantidad de preguntas
                <select
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                >
                  <option value={5}>5 preguntas</option>
                  <option value={10}>10 preguntas</option>
                </select>
              </label>

              <button type="submit" disabled={starting || !category}>
                {starting ? "Iniciando..." : "Empezar a jugar"}
              </button>
            </form>
          ) : (
            <p>No hay preguntas disponibles para comenzar una partida.</p>
          )}
        </section>
      )}

      <nav className="dashboard-links">
        <Link to="/app/history">Ver historial →</Link>
        <Link to="/app/ranking">Ver ranking →</Link>
      </nav>
    </div>
  );
}
