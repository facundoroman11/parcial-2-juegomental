import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import AppError from './AppError.js';

const TOKEN_LIFETIME_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET debe configurarse con al menos 32 caracteres.');
  }
  return secret;
}

export function createAccessToken(userId) {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    sub: userId,
    jti: randomUUID(),
    iat: now,
    exp: now + TOKEN_LIFETIME_SECONDS
  };
  const encodedHeader = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const content = encodedHeader + '.' + encodedPayload;
  const signature = createHmac('sha256', getSecret()).update(content).digest('base64url');
  return { token: content + '.' + signature, claims, expiresAt: new Date(claims.exp * 1000) };
}

export function verifyAccessToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('invalid token');
    const content = parts[0] + '.' + parts[1];
    const expected = createHmac('sha256', getSecret()).update(content).digest();
    const actual = Buffer.from(parts[2], 'base64url');
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) throw new Error('invalid signature');
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (header.alg !== 'HS256' || typeof claims.sub !== 'string' || typeof claims.jti !== 'string' || claims.exp <= now) throw new Error('invalid claims');
    return claims;
  } catch {
    throw new AppError(401, 'La sesión venció o el token no es válido. Iniciá sesión otra vez.');
  }
}
