import AppError from '../utils/AppError.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(404, 'No encontramos esa ruta.'));
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const message = error.isOperational
    ? error.message
    : 'Ocurrió un error interno del servidor.';

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({ error: message });
}