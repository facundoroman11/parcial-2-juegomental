import { prisma } from '../lib/prisma.js';
import AppError from '../utils/AppError.js';
import { mapGame } from './stats.service.js';

const QUESTION_TIME_SECONDS = 15;
const gameInclude = {
  questions: {
    orderBy: { position: 'asc' },
    include: { options: { orderBy: { position: 'asc' } } }
  }
};

function mapPublicQuestion(item) {
  return {
    id: item.questionId,
    category: item.categorySnapshot,
    question: item.promptSnapshot,
    points: item.pointsSnapshot,
    options: item.options.map((option) => option.textSnapshot)
  };
}

function mapActiveGame(game) {
  return {
    gameId: game.id,
    category: game.category.slug,
    questions: game.questions.map(mapPublicQuestion),
    currentIndex: game.currentIndex,
    answers: game.questions.map((question) => ({ selectedIndex: question.selectedOptionPosition ?? -1 })).slice(0, game.currentIndex),
    questionExpiresAt: game.questionExpiresAt?.getTime() ?? null
  };
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export async function startGame(userId, categorySlug, amountInput) {
  const amount = Number(amountInput);
  if (typeof categorySlug !== 'string' || ![5, 10].includes(amount)) {
    throw new AppError(400, 'Elegí una categoría y 5 o 10 preguntas.');
  }

  return prisma.$transaction(async (tx) => {
    const existingGame = await tx.game.findFirst({ where: { userId, status: 'ACTIVE' }, select: { id: true } });
    if (existingGame) {
      throw new AppError(409, 'Ya tenés una partida activa. Debés continuarla o abandonarla antes de comenzar otra.');
    }

    const category = await tx.category.findUnique({ where: { slug: categorySlug } });
    if (!category || !category.isActive) throw new AppError(400, 'Seleccioná una categoría válida.');

    const available = await tx.question.findMany({
      where: { categoryId: category.id, archivedAt: null },
      include: { options: { orderBy: { position: 'asc' } } }
    });
    const selected = shuffled(available).slice(0, amount);
    if (selected.length < amount) throw new AppError(400, 'No hay preguntas suficientes en esa categoría.');

    const now = new Date();
    const expiresAt = new Date(now.getTime() + QUESTION_TIME_SECONDS * 1000);
    const game = await tx.game.create({
      data: {
        userId, categoryId: category.id, usernameSnapshot: (await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { username: true } })).username,
        categoryNameSnapshot: category.name, totalQuestions: amount,
        startedAt: now, questionExpiresAt: expiresAt,
        questions: { create: selected.map((question, position) => ({
          questionId: question.id, position, promptSnapshot: question.prompt,
          categorySnapshot: category.slug, correctIndexSnapshot: question.options.findIndex((option) => option.isCorrect),
          pointsSnapshot: question.points,
          options: { create: question.options.map((option) => ({ textSnapshot: option.text, position: option.position, wasCorrect: option.isCorrect })) }
        })) }
      }, include: { ...gameInclude, category: true }
    });
    return mapActiveGame(game);
  });
}

export async function getActiveGame(userId) {
  const game = await prisma.game.findFirst({
    where: { userId, status: 'ACTIVE' }, orderBy: { startedAt: 'desc' },
    include: { ...gameInclude, category: true }
  });
  return game ? mapActiveGame(game) : null;
}

export async function submitGameAnswer(gameId, user, questionIndex, selectedIndex) {
  if (!Number.isInteger(questionIndex) || !Number.isInteger(selectedIndex)) {
    throw new AppError(400, 'La respuesta enviada no es válida.');
  }

  return prisma.$transaction(async (tx) => {
    const game = await tx.game.findFirst({ where: { id: gameId, userId: user.id, status: 'ACTIVE' }, include: gameInclude });
    if (!game) throw new AppError(404, 'Partida no encontrada.');
    const currentIndex = game.currentIndex;
    if (questionIndex !== currentIndex) throw new AppError(409, 'La pregunta ya fue respondida o no corresponde al turno actual.');
    if (currentIndex >= game.totalQuestions) throw new AppError(409, 'La partida ya fue completada.');

    const question = game.questions[currentIndex];
    if (!question) throw new AppError(404, 'La pregunta de esta partida ya no existe.');
    if (selectedIndex < -1 || selectedIndex >= question.options.length) throw new AppError(400, 'La opción seleccionada no es válida.');

    const now = new Date();
    const finalSelection = game.questionExpiresAt && now >= game.questionExpiresAt ? -1 : selectedIndex;
    const isCorrect = finalSelection === question.correctIndexSnapshot;
    const prior = game.questions.slice(0, currentIndex);
    let streak = 0;
    for (let index = prior.length - 1; index >= 0 && prior[index].isCorrect; index -= 1) streak += 1;
    streak = isCorrect ? streak + 1 : 0;
    const nextIndex = currentIndex + 1;
    const nextExpiry = nextIndex < game.totalQuestions ? new Date(now.getTime() + QUESTION_TIME_SECONDS * 1000) : null;

    await tx.gameQuestion.update({
      where: { id: question.id },
      data: {
        selectedOptionPosition: finalSelection >= 0 ? finalSelection : null,
        isCorrect, pointsEarned: isCorrect ? question.pointsSnapshot : 0, answeredAt: now
      }
    });
    const updated = await tx.game.update({
      where: { id: game.id },
      data: {
        currentIndex: nextIndex,
        correctAnswers: { increment: isCorrect ? 1 : 0 },
        score: { increment: isCorrect ? question.pointsSnapshot : 0 },
        bestStreak: Math.max(game.bestStreak, streak),
        questionExpiresAt: nextExpiry
      }, include: gameInclude
    });
    return {
      currentIndex: updated.currentIndex,
      answers: updated.questions.slice(0, updated.currentIndex).map((item) => ({ selectedIndex: item.selectedOptionPosition ?? -1 })),
      questionExpiresAt: updated.questionExpiresAt?.getTime() ?? null,
      completed: updated.currentIndex >= updated.totalQuestions
    };
  });
}

export async function finishGame(gameId, user, abandoned = false) {
  if (typeof abandoned !== 'boolean') throw new AppError(400, 'El estado de finalización no es válido.');

  return prisma.$transaction(async (tx) => {
    const game = await tx.game.findFirst({ where: { id: gameId, userId: user.id, status: 'ACTIVE' }, include: { ...gameInclude, category: true } });
    if (!game) throw new AppError(404, 'Partida no encontrada.');
    if (!abandoned && game.currentIndex !== game.totalQuestions) throw new AppError(400, 'Todavía quedan preguntas por responder.');

    const now = new Date();
    const duration = Math.max(1, Math.round((now.getTime() - game.startedAt.getTime()) / 1000));
    const updated = await tx.game.update({
      where: { id: game.id },
      data: {
        status: abandoned ? 'ABANDONED' : 'COMPLETED',
        finishedAt: now, durationSeconds: duration, questionExpiresAt: null
      }, include: { ...gameInclude, category: true }
    });
    return mapGame(updated);
  });
}

export async function listUserGames(userId, category, status) {
  const allowedStatuses = { completed: 'COMPLETED', abandoned: 'ABANDONED' };
  const normalizedStatus = typeof status === 'string' ? allowedStatuses[status.toLowerCase()] : undefined;
  const games = await prisma.game.findMany({
    where: {
      userId,
      ...(normalizedStatus ? { status: normalizedStatus } : { status: { in: ['COMPLETED', 'ABANDONED'] } }),
      ...(category ? { category: { slug: category } } : {})
    }, orderBy: { finishedAt: 'desc' }, include: { ...gameInclude, category: true }
  });
  return games.map(mapGame);
}
