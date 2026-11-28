import { randomBytes } from 'node:crypto';
import { readDatabase, saveDatabase } from '../repositories/database.repository.js';
import { createUser } from '../models/user.model.js';
import { createSession } from '../models/session.model.js';
import { createSalt, hashPassword, passwordMatches } from '../utils/password.js';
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
  const database = await readDatabase();
  const usernameTaken = database.users.some((user) =>
    user.username.toLowerCase() === input.username.toLowerCase()
  );
  const emailTaken = database.users.some((user) => user.email === input.email);

  if (usernameTaken || emailTaken) {
    throw new AppError(409, 'Ese usuario o correo ya está registrado.');
  }

  const salt = createSalt();
  const user = createUser({
    id: randomBytes(12).toString('hex'),
    username: input.username,
    email: input.email,
    salt,
    passwordHash: hashPassword(input.password, salt)
  });
  const token = createSessionToken();

  database.users.push(user);
  database.sessions.push(createSession(token, user.id));
  await saveDatabase(database);

  return { token, user: toPublicUser(user) };
}

export async function loginUser(identity, password) {
  const database = await readDatabase();
  const normalizedIdentity = identity.toLowerCase();
  const user = database.users.find((item) =>
    item.email === normalizedIdentity ||
    item.username.toLowerCase() === normalizedIdentity
  );

  if (!user || !passwordMatches(password, user.sal, user.password)) {
    throw new AppError(401, 'Usuario o contraseña incorrectos.');
  }

  const token = createSessionToken();
  database.sessions.push(createSession(token, user.id));
  await saveDatabase(database);

  return { token, user: toPublicUser(user) };
}

export async function findUserBySession(token) {
  const database = await readDatabase();
  const session = database.sessions.find((item) => item.token === token);
  return database.users.find((user) => user.id === session?.userId) || null;
}

export async function closeSession(token) {
  const database = await readDatabase();
  database.sessions = database.sessions.filter((session) => session.token !== token);
  await saveDatabase(database);
}

export async function createAdminFromEnvironment() {
  const database = await readDatabase();
  const hasAdmin = database.users.some((user) => user.role === 'admin');

  if (hasAdmin || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;

  const salt = createSalt();
  const admin = createUser({
    id: randomBytes(12).toString('hex'),
    username: process.env.ADMIN_USERNAME || 'admin',
    email: process.env.ADMIN_EMAIL.toLowerCase(),
    salt,
    passwordHash: hashPassword(process.env.ADMIN_PASSWORD, salt),
    role: 'admin'
  });

  database.users.push(admin);
  await saveDatabase(database);
  console.log('Se creó el administrador configurado en el archivo .env.');
}
