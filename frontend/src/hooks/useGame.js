import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { request, post } from "../services/api.js";
import useToast from "./useToast.js";
export default function useGame() {
  const { state: game } = useLocation(),
    navigate = useNavigate(),
    toast = useToast();
  const [index, setIndex] = useState(0),
    [seconds, setSeconds] = useState(15),
    [locked, setLocked] = useState(false),
    [answers, setAnswers] = useState([]),
    [selected, setSelected] = useState(null),
    lock = useRef(false),
    question = game?.questions?.[index];
  async function finish(list, abandoned = false) {
    try {
      const data = await request(
        "/games/" + game.gameId + "/finish",
        post({ answers: list, abandoned }),
      );
      navigate(abandoned ? "/app" : "/app/results", {
        replace: true,
        state: { result: data.result },
      });
      if (abandoned) toast("La partida quedó guardada como abandonada.");
    } catch (error) {
      toast(error.message);
      navigate("/app", { replace: true });
    }
  }
  function answer(choice) {
    if (lock.current || !game) return;
    lock.current = true;
    setLocked(true);
    setSelected(choice);
    const next = [...answers, { selectedIndex: choice }];
    setAnswers(next);
    window.setTimeout(() => {
      if (index + 1 === game.questions.length) {
        finish(next);
        return;
      }
      setIndex(index + 1);
      setSeconds(15);
      setSelected(null);
      setLocked(false);
      lock.current = false;
    }, 850);
  }
  useEffect(() => {
    if (!question || locked) return;
    const timer = window.setTimeout(
      () => (seconds <= 1 ? answer(-1) : setSeconds(seconds - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [question, index, seconds, locked]);
  useEffect(() => {
    if (!game?.gameId) navigate("/app", { replace: true });
  }, [game, navigate]);
  return {
    game,
    question,
    index,
    seconds,
    locked,
    selected,
    answers,
    answer,
    finish,
  };
}
