import { readDatabase } from '../repositories/database.repository.js';

export async function getUserStats(userId, category) {
  const database = await readDatabase();
  const games = database.results.filter((game) =>
    game.userId === userId &&
    game.status === 'completed' &&
    (!category || game.category === category)
  );
  const total = games.reduce((sum, game) => sum + game.total, 0);
  const correct = games.reduce((sum, game) => sum + game.correct, 0);

  return {
    games: games.length,
    total,
    correct,
    percent: total ? Math.round((correct / total) * 100) : 0,
    highScore: Math.max(0, ...games.map((game) => game.score)),
    bestStreak: Math.max(0, ...games.map((game) => game.bestStreak))
  };
}

export async function getRanking() {
  const database = await readDatabase();
  return database.results
    .filter((game) => game.status === 'completed')
    .sort((first, second) =>
      second.score - first.score ||
      first.duration - second.duration ||
      first.finishedAt - second.finishedAt
    )
    .slice(0, 10);
}