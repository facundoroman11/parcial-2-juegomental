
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

const categories = [
  { value: "fútbol_argentino", label: "Fútbol Argentino" },
  { value: "liga_española", label: "Liga Española" },
  { value: "premier_league", label: "Premier League" },
  { value: "fútbol_internacional", label: "Fútbol Internacional" },
];

export default function Admin() {
  const [questions, setQuestions] = useState([]);
  const [draft, setDraft] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  async function refresh() {
    const data = await request("/admin/questions");
    setQuestions(data.questions);
  }

  useEffect(() => {
    refresh()
      .catch((error) => toast(error.message))
      .finally(() => setLoading(false));
  }, []);

  function optionChange(index, value) {
    setDraft((current) => ({
      ...current,
      options: current.options.map((option, i) =>
        i === index ? value : option
      ),
    }));
  }

  async function submit(e) {
    e.preventDefault();

    try {
      const body = {
        ...draft,
        category: draft.category.trim(),
        question: draft.question.trim(),
        options: draft.options.map((option) => option.trim()),
        correctIndex: Number(draft.correctIndex),
        points: 10,
      };

      await request(
        "/admin/questions" + (editing ? "/" + editing.id : ""),
        {
          method: editing ? "PUT" : "POST",
          body: JSON.stringify(body),
        }
      );

      setDraft({ ...empty, options: [...empty.options] });
      setEditing(null);

      await refresh();
      toast("Pregunta guardada correctamente.");
    } catch (error) {
      toast(error.message);
    }
  }

  function edit(question) {
    setDraft({
      ...question,
      options: [...question.options],
    });

    setEditing(question);
  }

  async function remove(id) {
    if (!window.confirm("¿Eliminar esta pregunta?")) return;

    try {
      await request("/admin/questions/" + id, {
        method: "DELETE",
      });

      await refresh();
      toast("Pregunta eliminada correctamente.");

      if (editing?.id === id) {
        setDraft({ ...empty, options: [...empty.options] });
        setEditing(null);
      }
    } catch (error) {
      toast(error.message);
    }
  }

  function cancelEdit() {
    setDraft({ ...empty, options: [...empty.options] });
    setEditing(null);
  }

  if (loading) {
    return <p>Cargando preguntas…</p>;
  }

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
          <select
            value={draft.category}
            onChange={(e) =>
              setDraft({ ...draft, category: e.target.value })
            }
            required
          >
            <option value="">Seleccionar categoría</option>

            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Pregunta
          <input
            value={draft.question}
            onChange={(e) =>
              setDraft({ ...draft, question: e.target.value })
            }
            placeholder="Escribí la pregunta"
            required
          />
        </label>

        <div className="options-grid">
          {draft.options.map((option, index) => (
            <label key={index}>
              Opción {index + 1}
              <input
                value={option}
                onChange={(e) => optionChange(index, e.target.value)}
                placeholder={`Escribí la opción ${index + 1}`}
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
              setDraft({
                ...draft,
                correctIndex: Number(e.target.value),
              })
            }
          >
            {[0, 1, 2, 3].map((index) => (
              <option key={index} value={index}>
                Opción {index + 1}
              </option>
            ))}
          </select>
        </label>

        <div className="admin-actions">
          <button type="submit">
            {editing ? "Guardar cambios" : "Crear pregunta"}
          </button>

          {editing && (
            <button
              type="button"
              className="button-outline"
              onClick={cancelEdit}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <ul className="question-list">
        {questions.map((question) => (
          <li key={question.id}>
            <div>
              <b>{question.question}</b>
              <span>
                {categories.find(
                  (category) => category.value === question.category
                )?.label || question.category}
              </span>
            </div>

            <div className="question-actions">
              <button
                type="button"
                className="button-soft"
                onClick={() => edit(question)}
              >
                Editar
              </button>

              <button
                type="button"
                className="button-danger"
                onClick={() => remove(question.id)}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
