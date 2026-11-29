
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { request, post } from "../services/api.js";
import useToast from "./useToast.js";

export default function useGame() {
  const navigate = useNavigate();
  const toast = useToast();

  const [game, setGame] = useState(null);
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(15);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const lock = useRef(false);
  const question = game?.questions?.[index];

  // Recuperar la partida activa desde el backend.
  useEffect(() => {
    let cancelled = false;

    async function restoreGame() {
      try {
        const data = await request("/games/active");

        if (cancelled) return;

        if (!data.game) {
          navigate("/app", { replace: true });
          return;
        }

        setGame(data.game);
        setIndex(data.game.currentIndex);
        setAnswers(data.game.answers);

        const remaining = Math.max(
          0,
          Math.ceil((data.game.questionExpiresAt - Date.now()) / 1000)
        );

        setSeconds(remaining);
      } catch (error) {
        if (!cancelled) {
          toast(error.message);
          navigate("/app", { replace: true });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restoreGame();

    return () => {
      cancelled = true;
    };
  }, [navigate, toast]);

  // Finalizar o abandonar una partida.
  const finish = useCallback(async (_list, abandoned = false, force = false) => {
    if (!game || (lock.current && !force)) return;

    lock.current = true;
    setLocked(true);

    try {
      const data = await request(
        "/games/" + game.gameId + "/finish",
        post({ abandoned })
      );

      if (abandoned) {
        toast("La partida quedó guardada como abandonada.");
        navigate("/app", { replace: true });
      } else {
        navigate("/app/results", {
          replace: true,
          state: { result: data.result }
        });
      }
    } catch (error) {
      toast(error.message);
      setLocked(false);
      lock.current = false;
    }
  }, [game, navigate, toast]);

  // Registrar una respuesta en el backend.
  const answer = useCallback(async (choice) => {
    if (lock.current || !game || !question) return;

    lock.current = true;
    setLocked(true);
    setSelected(choice);

    try {
      const data = await request(
        "/games/" + game.gameId + "/answer",
        post({
          questionIndex: index,
          selectedIndex: choice
        })
      );

      setAnswers(data.answers);
      setIndex(data.currentIndex);

      if (data.completed) {
        await finish([], false, true);
        return;
      }

      setGame((previous) => ({
        ...previous,
        currentIndex: data.currentIndex,
        answers: data.answers,
        questionExpiresAt: data.questionExpiresAt
      }));

      setSeconds(
        Math.max(
          0,
          Math.ceil((data.questionExpiresAt - Date.now()) / 1000)
        )
      );

      window.setTimeout(() => {
        setSelected(null);
        setLocked(false);
        lock.current = false;
      }, 850);
    } catch (error) {
      toast(error.message);
      setLocked(false);
      lock.current = false;
    }
  }, [game, question, index, finish, toast]);

  // Mantener actualizado el temporizador.
  useEffect(() => {
    if (!game || !question || locked) return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((game.questionExpiresAt - Date.now()) / 1000)
      );

      setSeconds(remaining);

      if (remaining <= 0) {
        answer(-1);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [game, question, locked, answer]);

  return {
    game,
    question,
    index,
    seconds,
    locked: locked || loading,
    selected,
    answers,
    answer,
    finish,
    loading
  };
}
