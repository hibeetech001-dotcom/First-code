import {
  SESSION_COOKIE,
  parseCookies,
  readSecret,
  verifySession,
} from '../lib/auth.js';
import { readGithubCmsToken } from '../lib/cms-token.js';

/**
 * Hand the configured GitHub token to the admin page after the email/password
 * gate has succeeded.
 *
 * This endpoint is intentionally self-protecting: it verifies the signed
 * HttpOnly session cookie itself, so a request without a valid session gets a
 * 401 even if it reaches the function without passing through middleware.js.
 * Responses are never cached.
 */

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

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const secret = readSecret();
  const token = secret
    ? parseCookies(req.headers.cookie)[SESSION_COOKIE]
    : undefined;
  const session = secret ? verifySession(token, secret) : null;

  if (!session) {
    return sendJson(res, 401, { error: 'Sign in to the admin gate first.' });
  }

  const githubToken = readGithubCmsToken();
  if (!githubToken) {
    console.error(
      '[admin-cms-token] GITHUB_CMS_TOKEN is missing or invalid. Set it to a GitHub fine-grained token with Contents: Read and write for the portfolio repository.',
    );
    return sendJson(res, 503, {
      error: 'The content manager is not connected to GitHub yet.',
      code: 'CMS_TOKEN_MISSING',
    });
  }

  return sendJson(
    res,
    200,
    { token: githubToken },
    { Vary: 'Cookie' },
  );
}
