
import asyncHandler from '../utils/asyncHandler.js';

import {
  finishGame,
  getActiveGame,
  listUserGames,
  startGame,
  submitGameAnswer
} from '../services/game.service.js';

export const start = asyncHandler(async (req, res) => {
  const game = await startGame(
    req.user.id,
    req.body?.category,
    req.body?.amount
  );

  res.status(201).json(game);
});

export const active = asyncHandler(async (req, res) => {
  const game = await getActiveGame(req.user.id);

  res.json({ game });
});

export const answer = asyncHandler(async (req, res) => {
  const result = await submitGameAnswer(
    req.params.id,
    req.user,
    req.body?.questionIndex,
    req.body?.selectedIndex
  );

  res.json(result);
});

export const finish = asyncHandler(async (req, res) => {
  const result = await finishGame(
    req.params.id,
    req.user,
    req.body?.abandoned ?? false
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
