import { createHash, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import {
  SESSION_TTL_SECONDS,
  buildSessionCookie,
  headerValue,
  isSecureRequest,
  readSecret,
  signSession,
} from '../lib/auth.js';

const scrypt = promisify(scryptCallback);

const MAX_BODY_BYTES = 16 * 1024;
const MAX_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const FAILURE_DELAY_MS = 400;

// Best-effort, per-instance rate limiting. Vercel may run several instances,
// so this slows down casual brute-force attempts rather than replacing a
// dedicated rate limiter.
const attempts = new Map();

function sendJson(res, status, payload, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [name, value] of Object.entries(headers)) {
    res.setHeader(name, value);
  }
  res.end(JSON.stringify(payload));
}

function getClientKey(req) {
  const forwarded = headerValue(req.headers['x-forwarded-for']);
  if (forwarded.trim()) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function isSameOrigin(req) {
  const origin = headerValue(req.headers.origin);
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const host = headerValue(req.headers['x-forwarded-host'] || req.headers.host)
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(host) && originUrl.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function safeEqualText(a, b) {
  const digestA = createHash('sha256').update(a, 'utf8').digest();
  const digestB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(digestA, digestB);
}

function safeNext(value) {
  const fallback = '/admin/index.html';
  if (typeof value !== 'string' || value.length === 0 || value.length > 512) {
    return fallback;
  }
  if (value.startsWith('//') || value.includes('\\') || /[\r\n]/.test(value)) {
    return fallback;
  }
  if (!/^\/admin(?:\/|$|\?)/.test(value)) {
    return fallback;
  }

  try {
    const url = new URL(value, 'https://portfolio.invalid');
    if (url.origin !== 'https://portfolio.invalid') return fallback;
    if (!/^\/admin(?:\/|$)/.test(url.pathname)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Parse a scrypt hash in the format produced by scripts/hash-password.mjs:
 * scrypt$N$r$p$salt$hash (salt and hash are base64url encoded).
 */
function parsePasswordHash(value) {
  const parts = value.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return null;

  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isInteger(N) || N < 4096 || N > 1 << 20 || (N & (N - 1)) !== 0) {
    return null;
  }
  if (!Number.isInteger(r) || r < 1 || r > 32) return null;
  if (!Number.isInteger(p) || p < 1 || p > 16) return null;

  let salt;
  let hash;
  try {
    salt = Buffer.from(parts[4], 'base64url');
    hash = Buffer.from(parts[5], 'base64url');
  } catch {
    return null;
  }

  if (salt.length < 8 || hash.length < 32 || hash.length > 128) return null;

  const memory = 128 * N * r;
  if (memory > 256 * 1024 * 1024) return null;

  return {
    N,
    r,
    p,
    salt,
    hash,
    keylen: hash.length,
    maxmem: Math.max(64 * 1024 * 1024, memory + 1024 * 1024),
  };
}

async function verifyPassword(password, parsed) {
  try {
    const derived = await scrypt(password, parsed.salt, parsed.keylen, {
      N: parsed.N,
      r: parsed.r,
      p: parsed.p,
      maxmem: parsed.maxmem,
    });
    return derived.length === parsed.hash.length && timingSafeEqual(derived, parsed.hash);
  } catch (error) {
    console.error('[admin-login] Password verification failed:', error);
    return false;
  }
}

async function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      return req.body;
    }
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body);
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  if (!total) return null;

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

function isRateLimited(key, now) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (entry.reset <= now) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key, now) {
  const entry = attempts.get(key);
  if (!entry || entry.reset <= now) {
    attempts.set(key, { count: 1, reset: now + ATTEMPT_WINDOW_MS });
  } else {
    entry.count += 1;
  }

  if (attempts.size > 2000) {
    for (const [entryKey, value] of attempts) {
      if (value.reset <= now) attempts.delete(entryKey);
    }
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: 'Request origin is not allowed.' });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const passwordHashValue = process.env.ADMIN_PASSWORD_HASH?.trim();
  const secret = readSecret();

  if (!adminEmail || !passwordHashValue || !secret) {
    console.error(
      '[admin-login] Missing configuration: set ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and AUTH_SECRET.',
    );
    return sendJson(res, 503, {
      error: 'Sign-in is not configured yet. Set the admin environment variables for this deployment.',
    });
  }

  const passwordHash = parsePasswordHash(passwordHashValue);
  if (!passwordHash) {
    console.error('[admin-login] ADMIN_PASSWORD_HASH is not a valid scrypt hash.');
    return sendJson(res, 503, {
      error: 'Sign-in is not configured correctly. Regenerate ADMIN_PASSWORD_HASH.',
    });
  }

  const now = Date.now();
  const clientKey = getClientKey(req);

  if (isRateLimited(clientKey, now)) {
    const entry = attempts.get(clientKey);
    const retryAfter = entry ? Math.max(1, Math.ceil((entry.reset - now) / 1000)) : 900;
    res.setHeader('Retry-After', String(retryAfter));
    return sendJson(res, 429, {
      error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
    });
  }

  const body = await readJsonBody(req);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return sendJson(res, 400, { error: 'Invalid request.' });
  }

  const email =
    typeof body.email === 'string'
      ? body.email.trim().normalize('NFKC').toLowerCase()
      : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password || email.length > 320 || password.length > 1024) {
    recordFailure(clientKey, now);
    await wait(FAILURE_DELAY_MS);
    return sendJson(res, 401, { error: 'Incorrect email or password.' });
  }

  // Always run the password hash, even when the email is wrong, so the
  // response time does not reveal which field failed.
  const expectedEmail = adminEmail.normalize('NFKC').toLowerCase();
  const emailOk = safeEqualText(email, expectedEmail);
  const passwordOk = await verifyPassword(password, passwordHash);

  if (!emailOk || !passwordOk) {
    recordFailure(clientKey, now);
    await wait(FAILURE_DELAY_MS);
    return sendJson(res, 401, { error: 'Incorrect email or password.' });
  }

  attempts.delete(clientKey);

  const issuedAt = Math.floor(Date.now() / 1000);
  const token = signSession(
    {
      sub: expectedEmail,
      iat: issuedAt,
      exp: issuedAt + SESSION_TTL_SECONDS,
    },
    secret,
  );

  return sendJson(
    res,
    200,
    { ok: true, next: safeNext(body.next) },
    { 'Set-Cookie': buildSessionCookie(token, { secure: isSecureRequest(req) }) },
  );
}
