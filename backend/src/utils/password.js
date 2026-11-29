import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function createSalt() {
  return randomBytes(16).toString('hex');
}

export function hashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString('hex');
}

export function passwordMatches(password, salt, savedHash) {
  const actualHash = Buffer.from(hashPassword(password, salt), 'hex');
  const expectedHash = Buffer.from(savedHash, 'hex');

  return actualHash.length === expectedHash.length &&
    timingSafeEqual(actualHash, expectedHash);
}