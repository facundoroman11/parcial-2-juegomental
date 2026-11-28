import React from "react";
import { useEffect, useState } from "react";
import { request } from "../../services/api.js";
import useToast from "../../hooks/useToast.js";
import "./Admin.css";
const empty = {
  category: "",
  question: "",
  options: ["", "", "", ""],
  correctIndex: 0,
};
export default function Admin() {
  const [questions, setQuestions] = useState([]),
    [draft, setDraft] = useState(empty),
    [editing, setEditing] = useState(null),
    [loading, setLoading] = useState(true),
    toast = useToast();
  async function refresh() {
    const data = await request("/admin/questions");
    setQuestions(data.questions);
  }
  useEffect(() => {
    refresh()
      .catch((e) => toast(e.message))
      .finally(() => setLoading(false));
  }, []);
  function optionChange(index, value) {
    setDraft((current) => ({
      ...current,
      options: current.options.map((x, i) => (i === index ? value : x)),
    }));
  }
  async function submit(e) {
    e.preventDefault();
    try {
      const body = {
        ...draft,
        category: draft.category.trim(),
        question: draft.question.trim(),
        options: draft.options.map((x) => x.trim()),
        correctIndex: Number(draft.correctIndex),
        points: 10,
      };
      await request("/admin/questions" + (editing ? "/" + editing.id : ""), {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      setDraft(empty);
      setEditing(null);
      await refresh();
      toast("Pregunta guardada.");
    } catch (error) {
      toast(error.message);
    }
  }
  function edit(q) {
    setDraft({ ...q, options: [...q.options] });
    setEditing(q);
  }
  async function remove(id) {
    if (!window.confirm("¿Eliminar esta pregunta?")) return;
    try {
      await request("/admin/questions/" + id, { method: "DELETE" });
      await refresh();
      toast("Pregunta eliminada.");
    } catch (error) {
      toast(error.message);
    }
  }
  if (loading) return <p>Cargando preguntas…</p>;
  return (
    <section className="admin">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">HERRAMIENTAS DE ADMINISTRACIÓN</p>
          <h2>Banco de preguntas</h2>
        </div>
        <span>{questions.length} preguntas</span>
      </div>
      <form className="panel admin-form" onSubmit={submit}>
        <h3>{editing ? "Editar pregunta" : "Agregar pregunta"}</h3>
        <label>
          Categoría
          <input
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            placeholder="fútbol_argentino"
            required
          />
        </label>
        <label>
          Pregunta
          <input
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
            required
          />
        </label>
        <div className="options-grid">
          {draft.options.map((x, i) => (
            <label key={i}>
              Opción {i + 1}
              <input
                value={x}
                onChange={(e) => optionChange(i, e.target.value)}
                required
              />
            </label>
          ))}
        </div>
        <label>
          Respuesta correcta
          <select
            value={draft.correctIndex}
            onChange={(e) =>
              setDraft({ ...draft, correctIndex: Number(e.target.value) })
            }
          >
            {[0, 1, 2, 3].map((i) => (
              <option key={i} value={i}>
                Opción {i + 1}
              </option>
            ))}
          </select>
        </label>
        <div className="admin-actions">
          <button>{editing ? "Guardar cambios" : "Crear pregunta"}</button>
          {editing && (
            <button
              type="button"
              className="button-outline"
              onClick={() => {
                setDraft(empty);
                setEditing(null);
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      <ul className="question-list">
        {questions.map((q) => (
          <li key={q.id}>
            <div>
              <b>{q.question}</b>
              <span>{q.category.replaceAll("_", " ")}</span>
            </div>
            <div className="question-actions">
              <button className="button-soft" onClick={() => edit(q)}>
                Editar
              </button>
              <button className="button-danger" onClick={() => remove(q.id)}>
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
