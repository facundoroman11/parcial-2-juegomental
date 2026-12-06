import { prisma } from '../lib/prisma.js';
import AppError from '../utils/AppError.js';

function mapQuestion(question, includeAnswer = false) {
  const options = [...question.options].sort((a, b) => a.position - b.position);
  const result = {
    id: question.id,
    category: question.category.slug,
    question: question.prompt,
    points: question.points,
    options: options.map((option) => option.text)
  };
  if (includeAnswer) result.correctIndex = options.findIndex((option) => option.isCorrect);
  return result;
}

const questionInclude = { category: true, options: { orderBy: { position: 'asc' } } };

export async function listPublicQuestions(category) {
  const rows = await prisma.question.findMany({
    where: { archivedAt: null, ...(category ? { category: { slug: category, isActive: true } } : {}) },
    include: questionInclude,
    orderBy: [{ category: { name: 'asc' } }, { createdAt: 'asc' }]
  });
  return rows.map((question) => mapQuestion(question));
}

export async function listAdminQuestions() {
  const rows = await prisma.question.findMany({
    where: { archivedAt: null }, include: questionInclude,
    orderBy: [{ category: { name: 'asc' } }, { createdAt: 'asc' }]
  });
  return rows.map((question) => mapQuestion(question, true));
}

export async function createQuestion(input) {
  const category = await prisma.category.findUnique({ where: { slug: input.category } });
  if (!category || !category.isActive) throw new AppError(400, 'Seleccioná una categoría válida.');
  const created = await prisma.question.create({
    data: {
      categoryId: category.id, prompt: input.question, points: input.points || 10,
      options: { create: input.options.map((text, position) => ({ text, position, isCorrect: position === input.correctIndex })) }
    }, include: questionInclude
  });
  return mapQuestion(created, true);
}

export async function updateQuestion(id, input) {
  const category = await prisma.category.findUnique({ where: { slug: input.category } });
  if (!category || !category.isActive) throw new AppError(400, 'Seleccioná una categoría válida.');
  return prisma.$transaction(async (tx) => {
    const existing = await tx.question.findFirst({ where: { id, archivedAt: null }, select: { id: true } });
    if (!existing) throw new AppError(404, 'Pregunta no encontrada.');
    await tx.option.deleteMany({ where: { questionId: id } });
    const updated = await tx.question.update({
      where: { id },
      data: {
        categoryId: category.id, prompt: input.question, points: input.points || 10,
        options: { create: input.options.map((text, position) => ({ text, position, isCorrect: position === input.correctIndex })) }
      }, include: questionInclude
    });
    return mapQuestion(updated, true);
  });
}

export async function deleteQuestion(id) {
  return prisma.$transaction(async (tx) => {
    const question = await tx.question.findFirst({ where: { id, archivedAt: null }, select: { id: true } });
    if (!question) throw new AppError(404, 'Pregunta no encontrada.');
    const wasPlayed = await tx.gameQuestion.count({ where: { questionId: id } });
    if (wasPlayed) {
      await tx.question.update({ where: { id }, data: { archivedAt: new Date() } });
      return { archived: true };
    }
    await tx.question.delete({ where: { id } });
    return { archived: false };
  });
}
