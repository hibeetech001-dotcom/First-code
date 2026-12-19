import { clearSessionCookie, isSecureRequest } from '../lib/auth.js';

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

export default function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  res.setHeader(
    'Set-Cookie',
    clearSessionCookie({ secure: isSecureRequest(req) }),
  );

  if (req.method === 'GET') {
    res.statusCode = 302;
    res.setHeader('Location', '/login/');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.end();
    return;
  }

  return sendJson(res, 200, { ok: true });
}
