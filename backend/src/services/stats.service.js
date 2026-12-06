import { prisma } from '../lib/prisma.js';

function gameCategoryWhere(category) {
  return category ? { category: { slug: category } } : {};
}

export async function getUserStats(userId, category) {
  const games = await prisma.game.findMany({
    where: { userId, status: 'COMPLETED', ...gameCategoryWhere(category) },
    select: { totalQuestions: true, correctAnswers: true, score: true, bestStreak: true }
  });
  const total = games.reduce((sum, game) => sum + game.totalQuestions, 0);
  const correct = games.reduce((sum, game) => sum + game.correctAnswers, 0);
  return {
    games: games.length, total, correct,
    percent: total ? Math.round((correct / total) * 100) : 0,
    highScore: Math.max(0, ...games.map((game) => game.score)),
    bestStreak: Math.max(0, ...games.map((game) => game.bestStreak))
  };
}

function mapGame(game) {
  const answers = [...game.questions].sort((a, b) => a.position - b.position).map((question) => ({
    questionId: question.questionId,
    correct: Boolean(question.isCorrect),
    selectedIndex: question.selectedOptionPosition ?? -1,
    points: question.pointsEarned
  }));
  return {
    id: game.id, userId: game.userId, username: game.usernameSnapshot,
    category: game.categoryNameSnapshot, total: game.totalQuestions,
    correct: game.correctAnswers, incorrect: game.totalQuestions - game.correctAnswers,
    score: game.score, bestStreak: game.bestStreak,
    duration: game.durationSeconds || 1, finishedAt: game.finishedAt?.getTime() || 0,
    status: String(game.status).toLowerCase(), answers
  };
}

export async function getRanking() {
  const games = await prisma.game.findMany({
    where: { status: 'COMPLETED' },
    orderBy: [{ score: 'desc' }, { durationSeconds: 'asc' }, { finishedAt: 'asc' }],
    take: 10, include: { questions: true }
  });
  return games.map(mapGame);
}

export { mapGame };
