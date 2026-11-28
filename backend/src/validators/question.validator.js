import AppError from '../utils/AppError.js';

export function validateQuestion(input = {}) {
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const question = typeof input.question === 'string' ? input.question.trim() : '';
  const options = Array.isArray(input.options)
    ? input.options.map((option) => typeof option === 'string' ? option.trim() : '')
    : [];
  const correctIndex = Number(input.correctIndex);

  if (!category || !question) {
    throw new AppError(400, 'Completá la categoría y el texto de la pregunta.');
  }

  if (options.length !== 4 || options.some((option) => !option)) {
    throw new AppError(400, 'La pregunta debe tener cuatro opciones completas.');
  }

  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    throw new AppError(400, 'Elegí cuál de las cuatro opciones es la correcta.');
  }

  return {
    category,
    question,
    options,
    correctIndex,
    points: Number(input.points) || 10
  };
}