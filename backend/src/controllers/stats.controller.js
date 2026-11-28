import asyncHandler from '../utils/asyncHandler.js';
import { getUserStats, getRanking } from '../services/stats.service.js';

export const stats = asyncHandler(async (req, res) => {
  const result = await getUserStats(req.user.id, req.query.category);
  res.json(result);
});

export const ranking = asyncHandler(async (req, res) => {
  const result = await getRanking();
  res.json({ ranking: result });
});