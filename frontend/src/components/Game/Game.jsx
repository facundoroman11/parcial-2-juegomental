
import React from "react";
import useGame from "../../hooks/useGame.js";
import "./Game.css";

export default function Game() {
  const {
    game,
    question,
    index,
    seconds,
    locked,
    selected,
    answers,
    answer,
    finish,
    loading
  } = useGame();

  if (loading || !game) {
    return (
      <div className="loading-page">
        Recuperando tu partida…
      </div>
    );
  }

  if (!question) {
    return (
      <div className="loading-page">
        Preparando la siguiente pregunta…
      </div>
    );
  }

  const progress = Math.round(
    ((index + 1) / game.questions.length) * 100
  );

  return (
    <section className="game panel">
      <div className="game-toolbar">
        <span>
          Pregunta {index + 1} de {game.questions.length}
        </span>

        <span className={seconds <= 5 ? "timer urgent" : "timer"}>
          ⏱ {seconds}s
        </span>

        <button
          className="button-danger"
          disabled={locked}
          onClick={() => {
            if (
              window.confirm(
                "¿Abandonar la partida? Se guardará el avance."
              )
            ) {
              finish(answers, true);
            }
          }}
        >
          Abandonar
        </button>
      </div>

      <div className="game-progress">
        <i
          className={"progress-fill progress-fill-" + progress}
          style={{ width: progress + "%" }}
        />
      </div>

      <p className="eyebrow">
        {question.category.replaceAll("_", " ")}
      </p>

      <h2>{question.question}</h2>

      <div className="answer-list">
        {question.options.map((option, i) => (
          <button
            key={i}
            disabled={locked}
            className={
              selected === i
                ? "game-answer selected"
                : "game-answer"
            }
            onClick={() => answer(i)}
          >
            <span>{String.fromCharCode(65 + i)}</span>
            {option}
          </button>
        ))}
      </div>

      <p className="game-hint" aria-live="polite">
        {locked
          ? "Respuesta registrada."
          : "Elegí una opción antes de que termine el tiempo."}
      </p>
    </section>
  );
}
