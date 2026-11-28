import asyncHandler from '../utils/asyncHandler.js';
import { validateLogin, validateRegistration } from '../validators/auth.validator.js';
import {
  closeSession,
  loginUser,
  registerUser,
  toPublicUser
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const input = validateRegistration(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const input = validateLogin(req.body);
  const result = await loginUser(input.identity, input.password);
  res.json(result);
});

export const currentUser = (req, res) => {
  res.json({ user: toPublicUser(req.user) });
};

export const logout = asyncHandler(async (req, res) => {
  await closeSession(req.token);
  res.json({ message: 'Sesión cerrada.' });
});