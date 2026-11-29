import asyncHandler from '../utils/asyncHandler.js';
import { validateQuestion } from '../validators/question.validator.js';
import {
  createQuestion,
  deleteQuestion,
  listAdminQuestions,
  updateQuestion
} from '../services/question.service.js';

export const listQuestions = asyncHandler(async (req, res) => {
  const questions = await listAdminQuestions();
  res.json({ questions });
});

export const create = asyncHandler(async (req, res) => {
  const questionInput = validateQuestion(req.body);
  const question = await createQuestion(questionInput);
  res.status(201).json({ question });
});

export const update = asyncHandler(async (req, res) => {
  const questionInput = validateQuestion(req.body);
  const question = await updateQuestion(req.params.id, questionInput);
  res.json({ question });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteQuestion(req.params.id);
  res.json({ message: 'Pregunta eliminada.' });
});