import asyncHandler from '../utils/asyncHandler.js';
import {
  finishGame,
  listUserGames,
  startGame
} from '../services/game.service.js';

export const start = asyncHandler(async (req, res) => {
  const game = await startGame(req.user.id, req.body?.category, req.body?.amount);
  res.status(201).json(game);
});

export const finish = asyncHandler(async (req, res) => {
  const result = await finishGame(
    req.params.id,
    req.user,
    req.body?.answers,
    req.body?.abandoned
  );
  res.status(201).json({ result });
});

export const history = asyncHandler(async (req, res) => {
  const games = await listUserGames(
    req.user.id,
    req.query.category,
    req.query.status
  );
  res.json({ games });
});