import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { findUserBySession } from '../services/auth.service.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const token = authorization.replace(/^Bearer\s+/i, '');
  if (!token || token === authorization) throw new AppError(401, 'Iniciá sesión para continuar.');
  const user = await findUserBySession(token);
  if (!user) throw new AppError(401, 'La sesión venció. Iniciá sesión otra vez.');
  req.user = { ...user, role: String(user.role).toLowerCase() };
  req.token = token;
  next();
});

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return next(new AppError(403, 'Esta acción es solo para administradores.'));
  next();
}
