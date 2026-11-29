import AppError from '../utils/AppError.js';

export function validateRegistration(input = {}) {
  const username = typeof input.username === 'string' ? input.username.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = input.password;

  if (username.length < 4 || username.length > 16) {
    throw new AppError(400, 'El usuario debe tener entre 4 y 16 caracteres.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'Ingresá un correo válido.');
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError(400, 'La contraseña debe tener al menos 8 caracteres.');
  }

  return { username, email, password };
}

export function validateLogin(input = {}) {
  const identity = typeof input.identity === 'string' ? input.identity.trim() : '';
  const password = input.password;

  if (!identity || typeof password !== 'string' || !password) {
    throw new AppError(400, 'Completá usuario y contraseña.');
  }

  return { identity, password };
}