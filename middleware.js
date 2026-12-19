import { next } from '@vercel/functions';
import {
  SESSION_COOKIE,
  parseCookies,
  readSecret,
  verifySession,
} from './lib/auth.js';

/**
 * Vercel Routing Middleware for the admin gate.
 *
 * The public portfolio is untouched. Requests for the content manager are
 * allowed only when they carry a valid, signed session cookie. Everything else
 * is sent to /login/ with the original admin path preserved in `?next=`.
 */
export const config = {
  runtime: 'nodejs',
  matcher: ['/admin', '/admin/:path*', '/login', '/login/:path*'],
};

const LOGIN_PATHS = new Set(['/login', '/login/', '/login/index.html']);

function redirect(location) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: location.toString(),
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

function noStore() {
  return { headers: { 'Cache-Control': 'no-store, max-age=0' } };
}

export default function middleware(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // The CMS configuration is already public in the repository. Letting it
  // through avoids relying on the CMS's fetch credentials mode and keeps the
  // admin page able to load its collections after sign-in.
  if (pathname === '/admin/config.yml') {
    return next();
  }

  const secret = readSecret();
  const session = secret
    ? verifySession(
        parseCookies(request.headers.get('cookie'))[SESSION_COOKIE],
        secret,
      )
    : null;

  if (LOGIN_PATHS.has(pathname)) {
    if (session) {
      return redirect(new URL('/admin/index.html', url));
    }
    return next(noStore());
  }

  if (!session) {
    const loginUrl = new URL('/login/', url);
    if (pathname !== '/admin' && pathname !== '/admin/') {
      loginUrl.searchParams.set('next', pathname + url.search);
    }
    return redirect(loginUrl);
  }

  return next(noStore());
}
