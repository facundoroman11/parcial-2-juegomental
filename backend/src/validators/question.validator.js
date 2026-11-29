
import AppError from '../utils/AppError.js';

const ALLOWED_CATEGORIES = [
  'fútbol_argentino',
  'liga_española',
  'premier_league',
  'fútbol_internacional'
];

export function validateQuestion(input = {}) {
  const category =
    typeof input.category === 'string' ? input.category.trim() : '';

  const question =
    typeof input.question === 'string' ? input.question.trim() : '';

  const options = Array.isArray(input.options)
    ? input.options.map((option) =>
        typeof option === 'string' ? option.trim() : ''
      )
    : [];

  const correctIndex = Number(input.correctIndex);
  const points = input.points === undefined ? 10 : Number(input.points);

  if (!ALLOWED_CATEGORIES.includes(category)) {
    throw new AppError(400, 'Seleccioná una categoría válida.');
  }

  if (!question) {
    throw new AppError(400, 'Completá el texto de la pregunta.');
  }

  if (options.length !== 4 || options.some((option) => !option)) {
    throw new AppError(400, 'La pregunta debe tener cuatro opciones completas.');
  }

  if (new Set(options).size !== 4) {
    throw new AppError(400, 'Las cuatro opciones deben ser diferentes.');
  }

  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    throw new AppError(400, 'Elegí cuál de las cuatro opciones es la correcta.');
  }

  if (!Number.isInteger(points) || points < 1 || points > 100) {
    throw new AppError(400, 'Los puntos deben ser un número entero entre 1 y 100.');
  }

  return {
    category,
    question,
    options,
    correctIndex,
    points
  };
}
