import { randomBytes } from 'node:crypto';
import { readDatabase, saveDatabase } from '../repositories/database.repository.js';
import AppError from '../utils/AppError.js';
import { createQuestion as createQuestionModel } from '../models/question.model.js';

function removeCorrectAnswer(question) {
  const { correctIndex, ...publicQuestion } = question;
  return publicQuestion;
}

export async function listPublicQuestions(category) {
  const database = await readDatabase();
  return database.questions
    .filter((question) => !category || question.category === category)
    .map(removeCorrectAnswer);
}

export async function listAdminQuestions() {
  const database = await readDatabase();
  return database.questions;
}

export async function createQuestion(input) {
  const database = await readDatabase();
  const question = createQuestionModel({
    ...input,
    id: Date.now() + Number.parseInt(randomBytes(2).toString('hex'), 16)
  });

  database.questions.push(question);
  await saveDatabase(database);
  return question;
}

export async function updateQuestion(id, input) {
  const database = await readDatabase();
  const question = database.questions.find((item) => String(item.id) === id);

  if (!question) throw new AppError(404, 'Pregunta no encontrada.');

  Object.assign(question, input, { points: input.points || 10 });
  await saveDatabase(database);
  return question;
}

export async function deleteQuestion(id) {
  const database = await readDatabase();
  const questionsBeforeDelete = database.questions.length;
  database.questions = database.questions.filter((item) => String(item.id) !== id);

  if (database.questions.length === questionsBeforeDelete) {
    throw new AppError(404, 'Pregunta no encontrada.');
  }

  await saveDatabase(database);
}

