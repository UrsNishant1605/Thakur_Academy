import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = '__session';
export const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: Math.floor(SESSION_DURATION_MS / 1000),
};

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  }
  return secret;
}

export function assertSessionSecret() {
  getSessionSecret();
}

export function createSessionToken(userId: string) {
  const payload = `${userId}.${Date.now() + SESSION_DURATION_MS}`;
  const signature = createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string) {
  const [userId, expiresAtText, signature, extra] = token.split('.');
  if (
    !userId ||
    !/^[a-f\d]{24}$/i.test(userId) ||
    !expiresAtText ||
    !signature ||
    extra !== undefined ||
    !/^[a-f\d]{64}$/i.test(signature)
  ) {
    return null;
  }

  const expiresAt = Number(expiresAtText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) return null;

  const expected = createHmac('sha256', getSessionSecret()).update(`${userId}.${expiresAtText}`).digest();
  const received = Buffer.from(signature, 'hex');
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  return userId;
}
