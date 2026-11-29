
import { randomBytes } from 'node:crypto';
import {
  readDatabase,
  updateDatabase
} from '../repositories/database.repository.js';
import AppError from '../utils/AppError.js';
import { createGame } from '../models/game.model.js';
import { createGameResult } from '../models/gameResult.model.js';

const QUESTION_TIME = 15;

function getPublicQuestions(database, questionIds) {
  return questionIds.map((id) => {
    const question = database.questions.find((item) => item.id === id);

    if (!question) {
      throw new AppError(404, 'Una pregunta de la partida ya no existe.');
    }

    const { correctIndex, ...publicQuestion } = question;
    return publicQuestion;
  });
}

export async function startGame(userId, category, amountInput) {
  const amount = Number(amountInput);

  if (typeof category !== 'string' || ![5, 10].includes(amount)) {
    throw new AppError(400, 'Elegí una categoría y 5 o 10 preguntas.');
  }

  return updateDatabase((database) => {
    const existingGame = database.games.find(
      (game) => game.userId === userId
    );

    if (existingGame) {
      throw new AppError(
        409,
        'Ya tenés una partida activa. Debés continuarla o abandonarla antes de comenzar otra.'
      );
    }

    const availableQuestions = database.questions
      .filter((question) => question.category === category)
      .sort(() => Math.random() - 0.5)
      .slice(0, amount);

    if (availableQuestions.length < amount) {
      throw new AppError(
        400,
        'No hay preguntas suficientes en esa categoría.'
      );
    }

    const game = createGame({
      id: randomBytes(12).toString('hex'),
      userId,
      category,
      questionIds: availableQuestions.map((question) => question.id)
    });

    database.games.push(game);

    return {
      gameId: game.id,
      category: game.category,
      questions: getPublicQuestions(database, game.questionIds),
      currentIndex: game.currentIndex,
      answers: game.answers,
      questionExpiresAt: game.questionExpiresAt
    };
  });
}

export async function getActiveGame(userId) {
  const database = await readDatabase();

  const game = database.games
    .filter((item) => item.userId === userId)
    .sort((a, b) => b.started - a.started)[0];

  if (!game) return null;

  return {
    gameId: game.id,
    category: game.category,
    questions: getPublicQuestions(database, game.questionIds),
    currentIndex: game.currentIndex ?? 0,
    answers: game.answers ?? [],
    questionExpiresAt:
      game.questionExpiresAt ??
      game.started + QUESTION_TIME * 1000
  };
}

export async function submitGameAnswer(
  gameId,
  user,
  questionIndex,
  selectedIndex
) {
  if (
    !Number.isInteger(questionIndex) ||
    !Number.isInteger(selectedIndex)
  ) {
    throw new AppError(400, 'La respuesta enviada no es válida.');
  }

  return updateDatabase((database) => {
    const game = database.games.find(
      (item) => item.id === gameId && item.userId === user.id
    );

    if (!game) {
      throw new AppError(404, 'Partida no encontrada.');
    }

    const currentIndex = game.currentIndex ?? 0;

    if (questionIndex !== currentIndex) {
      throw new AppError(
        409,
        'La pregunta ya fue respondida o no corresponde al turno actual.'
      );
    }

    if (currentIndex >= game.questionIds.length) {
      throw new AppError(409, 'La partida ya fue completada.');
    }

    const question = database.questions.find(
      (item) => item.id === game.questionIds[currentIndex]
    );

    if (!question) {
      throw new AppError(
        404,
        'La pregunta de esta partida ya no existe.'
      );
    }

    if (
      selectedIndex < -1 ||
      selectedIndex >= question.options.length
    ) {
      throw new AppError(400, 'La opción seleccionada no es válida.');
    }

    const now = Date.now();
    const expiresAt =
      game.questionExpiresAt ??
      game.started + QUESTION_TIME * 1000;

    const finalSelection = now >= expiresAt ? -1 : selectedIndex;

    game.answers = game.answers ?? [];
    game.answers.push({ selectedIndex: finalSelection });
    game.currentIndex = currentIndex + 1;
    game.updatedAt = now;

    const completed = game.currentIndex >= game.questionIds.length;

    game.questionExpiresAt = completed
      ? null
      : now + QUESTION_TIME * 1000;

    return {
      currentIndex: game.currentIndex,
      answers: game.answers,
      questionExpiresAt: game.questionExpiresAt,
      completed
    };
  });
}

export async function finishGame(gameId, user, abandoned = false) {
  if (typeof abandoned !== 'boolean') {
    throw new AppError(400, 'El estado de finalización no es válido.');
  }

  return updateDatabase((database) => {
    const game = database.games.find(
      (item) => item.id === gameId && item.userId === user.id
    );

    if (!game) {
      throw new AppError(404, 'Partida no encontrada.');
    }

    const answers = game.answers ?? [];

    if (!abandoned && answers.length !== game.questionIds.length) {
      throw new AppError(
        400,
        'Todavía quedan preguntas por responder.'
      );
    }

    let streak = 0;
    let bestStreak = 0;
    let correct = 0;
    let score = 0;

    const savedAnswers = game.questionIds.map((questionId, index) => {
      const question = database.questions.find(
        (item) => item.id === questionId
      );

      if (!question) {
        throw new AppError(
          404,
          'Una pregunta de la partida ya no existe.'
        );
      }

      const submittedAnswer = answers[index] || {};
      const selectedIndex = Number.isInteger(
        submittedAnswer.selectedIndex
      )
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
      duration: Math.max(
        1,
        Math.round((Date.now() - game.started) / 1000)
      ),
      finishedAt: Date.now(),
      status: abandoned ? 'abandoned' : 'completed',
      answers: savedAnswers
    });

    database.games = database.games.filter(
      (item) => item.id !== game.id
    );

    database.results.push(result);

    return result;
  });
}

export async function listUserGames(userId, category, status) {
  const database = await readDatabase();

  return database.results
    .filter((game) => game.userId === userId)
    .filter((game) => !category || game.category === category)
    .filter((game) => !status || game.status === status)
    .sort(
      (first, second) => second.finishedAt - first.finishedAt
    );
}
