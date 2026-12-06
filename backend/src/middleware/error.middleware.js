import AppError from '../utils/AppError.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(404, 'No encontramos esa ruta.'));
}

export function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.isOperational ? error.message : 'Ocurrió un error interno del servidor.';

  if (error.code === 'P2002') {
    statusCode = 409;
    message = 'Ya existe un registro con esos datos.';
  } else if (error.code === 'P2025') {
    statusCode = 404;
    message = 'No encontramos el recurso solicitado.';
  } else if (error.code === 'P2003') {
    statusCode = 409;
    message = 'No se puede completar la acción porque el registro está relacionado con otros datos.';
  }

  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({ error: message });
}
