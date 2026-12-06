import { randomBytes } from 'node:crypto';
import { prisma } from '../lib/prisma.js';
import { createSalt, hashPassword, passwordMatches } from '../utils/password.js';
import { createAccessToken, verifyAccessToken } from '../utils/jwt.js';
import AppError from '../utils/AppError.js';

export function toPublicUser(user) {
  return { id: user.id, username: user.username, email: user.email, role: String(user.role).toLowerCase() };
}

async function createSession(user) {
  const access = createAccessToken(user.id);
  await prisma.authSession.create({
    data: { jwtId: access.claims.jti, userId: user.id, expiresAt: access.expiresAt }
  });
  return { token: access.token, user: toPublicUser(user) };
}

export async function registerUser(input) {
  const username = input.username.trim();
  const email = input.email.trim().toLowerCase();
  const salt = createSalt();
  const userId = randomBytes(16).toString('hex');
  const access = createAccessToken(userId);
  try {
    const user = await prisma.user.create({
      data: {
        id: userId, username, email, passwordSalt: salt,
        passwordHash: hashPassword(input.password, salt), role: 'USER',
        sessions: { create: { jwtId: access.claims.jti, expiresAt: access.expiresAt } }
      }
    });
    return { token: access.token, user: toPublicUser(user) };
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'Ese usuario o correo ya está registrado.');
    throw error;
  }
}

export async function loginUser(identity, password) {
  const normalized = identity.trim().toLowerCase();
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: normalized }, { username: normalized }] }
  });
  if (!user || !passwordMatches(password, user.passwordSalt, user.passwordHash)) {
    throw new AppError(401, 'Usuario o contraseña incorrectos.');
  }
  return createSession(user);
}

export async function findUserBySession(token) {
  const claims = verifyAccessToken(token);
  const session = await prisma.authSession.findFirst({
    where: { jwtId: claims.jti, userId: claims.sub, revokedAt: null, expiresAt: { gt: new Date() } },
    include: { user: true }
  });
  return session?.user || null;
}

export async function closeSession(token) {
  const claims = verifyAccessToken(token);
  await prisma.authSession.updateMany({
    where: { jwtId: claims.jti, userId: claims.sub, revokedAt: null },
    data: { revokedAt: new Date() }
  });
}
