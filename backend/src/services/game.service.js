import { randomBytes } from 'node:crypto';
import { readDatabase, saveDatabase } from '../repositories/database.repository.js';
import AppError from '../utils/AppError.js';
import { createGame } from '../models/game.model.js';
import { createGameResult } from '../models/gameResult.model.js';

export async function startGame(userId, category, amountInput) {
  const amount = Number(amountInput);
  if (typeof category !== 'string' || ![5, 10].includes(amount)) {
    throw new AppError(400, 'Elegí una categoría y 5 o 10 preguntas.');
  }

  const database = await readDatabase();
  const availableQuestions = database.questions
    .filter((question) => question.category === category)
    .sort(() => Math.random() - 0.5)
    .slice(0, amount);

  if (availableQuestions.length < amount) {
    throw new AppError(400, 'No hay preguntas suficientes en esa categoría.');
  }

  const game = createGame({
    id: randomBytes(12).toString('hex'),
    userId,
    category,
    questionIds: availableQuestions.map((question) => question.id)
  });

  database.games.push(game);
  await saveDatabase(database);

  return {
    gameId: game.id,
    questions: availableQuestions.map(({ correctIndex, ...question }) => question)
  };
}

export async function finishGame(gameId, user, answers, abandoned) {
  if (!Array.isArray(answers)) {
    throw new AppError(400, 'Faltan las respuestas de la partida.');
  }

  const database = await readDatabase();
  const game = database.games.find((item) =>
    item.id === gameId && item.userId === user.id
  );

  if (!game) throw new AppError(404, 'Partida no encontrada.');

  let streak = 0;
  let bestStreak = 0;
  let correct = 0;
  let score = 0;

  const savedAnswers = game.questionIds.map((questionId, index) => {
    const question = database.questions.find((item) => item.id === questionId);
    const submittedAnswer = answers[index] || {};
    const selectedIndex = Number.isInteger(submittedAnswer.selectedIndex)
      ? submittedAnswer.selectedIndex
      : -1;
    const isCorrect = selectedIndex === question.correctIndex;

    if (isCorrect) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      score += question.points || 10;
    } else {
      streak = 0;
    }

    return {
      questionId,
      correct: isCorrect,
      selectedIndex,
      points: isCorrect ? (question.points || 10) : 0
    };
  });

  const result = createGameResult({
    id: game.id,
    userId: user.id,
    username: user.username,
    category: game.category,
    total: game.questionIds.length,
    correct,
    incorrect: game.questionIds.length - correct,
    score,
    bestStreak,
    duration: Math.max(1, Math.round((Date.now() - game.started) / 1000)),
    finishedAt: Date.now(),
    status: abandoned ? 'abandoned' : 'completed',
    answers: savedAnswers
  });

  database.games = database.games.filter((item) => item.id !== game.id);
  database.results.push(result);
  await saveDatabase(database);

  return result;
}

export async function listUserGames(userId, category, status) {
  const database = await readDatabase();
  return database.results
    .filter((game) => game.userId === userId)
    .filter((game) => !category || game.category === category)
    .filter((game) => !status || game.status === status)
    .sort((first, second) => second.finishedAt - first.finishedAt);
}
