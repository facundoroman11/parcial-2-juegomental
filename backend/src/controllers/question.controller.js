import asyncHandler from '../utils/asyncHandler.js';
import { listPublicQuestions } from '../services/question.service.js';

export const listQuestions = asyncHandler(async (req, res) => {
  const questions = await listPublicQuestions(req.query.category);
  res.json({ questions });
});