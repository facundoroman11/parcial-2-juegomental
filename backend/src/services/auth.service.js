
import { randomBytes } from 'node:crypto';
import {
  readDatabase,
  updateDatabase
} from '../repositories/database.repository.js';
import { createUser } from '../models/user.model.js';
import { createSession } from '../models/session.model.js';
import {
  createSalt,
  hashPassword,
  passwordMatches
} from '../utils/password.js';
import AppError from '../utils/AppError.js';

export function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role
  };
}

function createSessionToken() {
  return randomBytes(32).toString('hex');
}

export async function registerUser(input) {
  const salt = createSalt();

  const user = createUser({
    id: randomBytes(12).toString('hex'),
    username: input.username,
    email: input.email,
    salt,
    passwordHash: hashPassword(input.password, salt)
  });

  const token = createSessionToken();

  return updateDatabase((database) => {
    const usernameTaken = database.users.some(
      (item) => item.username.toLowerCase() === input.username.toLowerCase()
    );

    const emailTaken = database.users.some(
      (item) => item.email.toLowerCase() === input.email.toLowerCase()
    );

    if (usernameTaken || emailTaken) {
      throw new AppError(409, 'Ese usuario o correo ya está registrado.');
    }

    database.users.push(user);
    database.sessions.push(createSession(token, user.id));

    return {
      token,
      user: toPublicUser(user)
    };
  });
}

export async function loginUser(identity, password) {
  const normalizedIdentity = identity.toLowerCase();
  const token = createSessionToken();

  return updateDatabase((database) => {
    const user = database.users.find(
      (item) =>
        item.email.toLowerCase() === normalizedIdentity ||
        item.username.toLowerCase() === normalizedIdentity
    );

    if (!user || !passwordMatches(password, user.sal, user.password)) {
      throw new AppError(401, 'Usuario o contraseña incorrectos.');
    }

    database.sessions.push(createSession(token, user.id));

    return {
      token,
      user: toPublicUser(user)
    };
  });
}

export async function findUserBySession(token) {
  const database = await readDatabase();

  const session = database.sessions.find(
    (item) => item.token === token
  );

  return database.users.find(
    (user) => user.id === session?.userId
  ) || null;
}

export async function closeSession(token) {
  return updateDatabase((database) => {
    database.sessions = database.sessions.filter(
      (session) => session.token !== token
    );
  });
}

export async function createAdminFromEnvironment() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    return;
  }

  const salt = createSalt();

  const admin = createUser({
    id: randomBytes(12).toString('hex'),
    username: process.env.ADMIN_USERNAME || 'admin',
    email: process.env.ADMIN_EMAIL.toLowerCase(),
    salt,
    passwordHash: hashPassword(process.env.ADMIN_PASSWORD, salt),
    role: 'admin'
  });

  const created = await updateDatabase((database) => {
    const hasAdmin = database.users.some(
      (user) => user.role === 'admin'
    );

    if (hasAdmin) return false;

    database.users.push(admin);
    return true;
  });

  if (created) {
    console.log('Se creó el administrador configurado en el archivo .env.');
  }
}
