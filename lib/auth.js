import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Shared session helpers for the Vercel admin gate.
 *
 * The session is a stateless, HMAC-signed token stored in an HttpOnly cookie.
 * Nothing sensitive is stored in the cookie itself; the signature proves that
 * the server issued it and the `exp` claim limits its lifetime.
 */

export const SESSION_COOKIE = 'portfolio_admin_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

/** Read and validate the signing secret from the environment. */
export function readSecret() {
  const secret = process.env.AUTH_SECRET?.trim();
  return typeof secret === 'string' && secret.length >= 32 ? secret : null;
}

function signBody(body, secret) {
  return createHmac('sha256', secret).update(`v1.${body}`).digest('base64url');
}

/** Create a signed session token from a JSON payload. */
export function signSession(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `v1.${body}.${signBody(body, secret)}`;
}

/**
 * Verify a session token and return its payload, or `null` when the token is
 * missing, malformed, tampered with, or expired.
 */
export function verifySession(token, secret, now = Math.floor(Date.now() / 1000)) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 4096) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1' || !parts[1] || !parts[2]) {
    return null;
  }

  const [, body, signature] = parts;
  const expected = Buffer.from(signBody(body, secret), 'base64url');
  let received;

  try {
    received = Buffer.from(signature, 'base64url');
  } catch {
    return null;
  }

  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!payload || typeof payload.sub !== 'string' || !payload.sub) {
    return null;
  }
  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
    return null;
  }
  if (payload.exp <= now || payload.exp > now + 60 * 60 * 24 * 30) {
    return null;
  }

  return payload;
}

/** Parse a Cookie request header into a plain object. */
export function parseCookies(header) {
  const cookies = Object.create(null);
  if (typeof header !== 'string' || !header) {
    return cookies;
  }

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;

    const name = part.slice(0, separator).trim();
    if (!name) continue;

    const value = part.slice(separator + 1).trim();
    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }
  }

  return cookies;
}

/** Build the Set-Cookie value for a signed session token. */
export function buildSessionCookie(token, { secure = true, maxAge = SESSION_TTL_SECONDS } = {}) {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

/** Read a Node request header value as a single string. */
export function headerValue(value) {
  if (Array.isArray(value)) return value[0] || '';
  return typeof value === 'string' ? value : '';
}

/**
 * Decide whether the session cookie should carry the `Secure` attribute.
 * Vercel terminates TLS and forwards `x-forwarded-proto`; local HTTP dev
 * servers are detected from the forwarded host so cookies still work there.
 */
export function isSecureRequest(req) {
  const proto = headerValue(req.headers['x-forwarded-proto'])
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (proto) return proto === 'https';

  const host = headerValue(req.headers['x-forwarded-host'] || req.headers.host)
    .split(',')[0]
    .trim()
    .toLowerCase();
  const hostname = host.replace(/:\d+$/, '');
  return !['localhost', '127.0.0.1', '[::1]', '::1'].includes(hostname);
}

/** Build the Set-Cookie value that removes the session cookie. */
export function clearSessionCookie({ secure = true } = {}) {
  const parts = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}
