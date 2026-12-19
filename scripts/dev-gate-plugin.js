import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { readGithubCmsToken } from '../lib/cms-token.js';

/**
 * Vite dev-server plugin that mirrors the deployed admin gate.
 *
 * Vercel runs `middleware.js` and the functions in `api/` itself. Plain Vite
 * does not, so this plugin loads the same modules for `npm run dev` and adds a
 * small adapter between Connect's Node request/response and the Web Request
 * used by the middleware. `vite build` and `vite preview` are untouched.
 */

const GATE_ENV_KEYS = ['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'AUTH_SECRET'];
const ENV_KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const GATE_PATH_PATTERN = /^\/(?:admin|login)(?:\/|$)/;
const ADMIN_REDIRECTS = new Set(['/admin', '/admin/']);
const LOGIN_REDIRECTS = new Set(['/login', '/login/']);

const state =
  (globalThis[Symbol.for('portfolio.devAdminGate')] ??= {
    initialEnv: { ...process.env },
    loadedKeys: new Set(),
  });

/**
 * Parse a .env file without expanding `$` sequences. Vite's own env loader
 * runs dotenv-expand, which would corrupt scrypt hashes such as
 * `scrypt$16384$8$1$...`.
 */
export function parseEnvFile(text) {
  const result = {};
  if (typeof text !== 'string' || text.length === 0) return result;

  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  for (let line of source.split(/\r?\n/)) {
    line = line.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('export ')) line = line.slice('export '.length).trim();

    const separator = line.indexOf('=');
    if (separator <= 0) continue;

    const key = line.slice(0, separator).trim();
    if (!ENV_KEY_PATTERN.test(key)) continue;

    let raw = line.slice(separator + 1).trim();
    let value = raw;

    if (raw.startsWith('"') || raw.startsWith("'") || raw.startsWith('`')) {
      const quote = raw[0];
      let unquoted = '';
      let closed = false;

      for (let index = 1; index < raw.length; index += 1) {
        const char = raw[index];
        if (quote === '"' && char === '\\' && index + 1 < raw.length) {
          const escaped = raw[(index += 1)];
          unquoted +=
            escaped === 'n'
              ? '\n'
              : escaped === 'r'
                ? '\r'
                : escaped === 't'
                  ? '\t'
                  : escaped;
          continue;
        }
        if (char === quote) {
          closed = true;
          break;
        }
        unquoted += char;
      }

      value = closed ? unquoted : raw.slice(1).trim();
    } else {
      const comment = raw.search(/\s#/);
      if (comment !== -1) value = raw.slice(0, comment).trim();
    }

    result[key] = value;
  }

  return result;
}

/** Load .env files into process.env, letting real shell variables win. */
function loadGateEnvironment(root, mode, logger) {
  for (const key of state.loadedKeys) {
    if (state.initialEnv[key] === undefined) delete process.env[key];
    else process.env[key] = state.initialEnv[key];
  }
  state.loadedKeys = new Set();

  const fileValues = {};
  const files = ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`];

  for (const file of files) {
    const filePath = path.join(root, file);
    if (!existsSync(filePath)) continue;
    try {
      Object.assign(fileValues, parseEnvFile(readFileSync(filePath, 'utf8')));
    } catch (error) {
      logger.warn(`[admin-gate] Could not read ${file}: ${error.message}`);
    }
  }

  for (const [key, value] of Object.entries(fileValues)) {
    if (state.initialEnv[key] !== undefined) continue;
    process.env[key] = value;
    state.loadedKeys.add(key);
  }

  const missing = GATE_ENV_KEYS.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    logger.warn(
      `[admin-gate] Local admin sign-in is not configured (missing ${missing.join(', ')}). ` +
        '/admin stays locked. Run "npm run setup-admin" and restart, or add the variables to .env.',
    );
  } else {
    logger.info('[admin-gate] Local admin sign-in gate is active for /admin.');
  }

  if (!readGithubCmsToken()) {
    logger.warn(
      '[admin-cms-token] GITHUB_CMS_TOKEN is missing or invalid; after sign-in, ' +
        '/admin will show setup steps instead of the content manager. Add a GitHub fine-grained ' +
        'token with Contents: Read and write for this repository to .env (or run ' +
        '"npm run setup-admin") and restart.',
    );
  }
}

function toWebHeaders(nodeHeaders) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(nodeHeaders || {})) {
    if (value === undefined || name.startsWith(':')) continue;
    if (Array.isArray(value)) {
      for (const item of value) headers.append(name, String(item));
    } else {
      headers.set(name, String(value));
    }
  }
  return headers;
}

function copyHeaders(res, headers) {
  for (const [name, value] of headers) {
    if (name.toLowerCase().startsWith('x-middleware-')) continue;
    res.setHeader(name, value);
  }
}

function sendJsonError(res, message) {
  if (res.headersSent) {
    if (!res.writableEnded) res.end();
    return;
  }
  res.statusCode = 500;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify({ error: message }));
}

const API_HANDLERS = {
  '/api/login': () => import('../api/login.js'),
  '/api/logout': () => import('../api/logout.js'),
  '/api/cms-token': () => import('../api/cms-token.js'),
};

function createGateMiddleware(server) {
  let middlewareModule;
  /** @type {Map<string, Promise<{ default: Function }>>} */
  const apiModules = new Map();

  async function loadModule() {
    middlewareModule ??= await import('../middleware.js');
    return middlewareModule.default;
  }

  async function loadApiHandler(pathname) {
    if (!apiModules.has(pathname)) {
      apiModules.set(pathname, API_HANDLERS[pathname]());
    }
    const module = await apiModules.get(pathname);
    return module.default;
  }

  return async function devAdminGate(req, res, next) {
    const rawUrl = req.url || '/';
    let url;
    try {
      url = new URL(rawUrl, `http://${req.headers.host || 'localhost'}`);
    } catch {
      return next();
    }
    const pathname = url.pathname;

    if (Object.hasOwn(API_HANDLERS, pathname)) {
      try {
        const handler = await loadApiHandler(pathname);
        await handler(req, res);
      } catch (error) {
        server.config.logger.error(
          `[admin-gate] ${pathname} failed: ${error?.stack || error}`,
        );
        sendJsonError(res, 'Internal server error.');
      }
      return;
    }

    if (!GATE_PATH_PATTERN.test(pathname)) return next();

    try {
      const handle = await loadModule();
      const request = new Request(url, {
        method: req.method || 'GET',
        headers: toWebHeaders(req.headers),
      });
      const response = await handle(request);

      if (!(response instanceof Response)) return next();

      if (response.headers.get('x-middleware-next') !== '1') {
        res.statusCode = response.status || 302;
        copyHeaders(res, response.headers);

        // Vercel config redirects use relative locations; keep dev redirects
        // relative too so the Host header is never reflected back to the client.
        const location = response.headers.get('location');
        if (location) {
          try {
            const resolved = new URL(location, url);
            res.setHeader(
              'Location',
              resolved.origin === url.origin
                ? `${resolved.pathname}${resolved.search}${resolved.hash}`
                : resolved.toString(),
            );
          } catch {
            // Leave the middleware's Location value untouched.
          }
        }

        res.end();
        return;
      }

      copyHeaders(res, response.headers);

      if (ADMIN_REDIRECTS.has(pathname)) {
        res.statusCode = 302;
        res.setHeader('Location', `/admin/index.html${url.search}`);
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.end();
        return;
      }

      if (LOGIN_REDIRECTS.has(pathname)) {
        res.statusCode = 302;
        res.setHeader('Location', `/login/index.html${url.search}`);
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.end();
        return;
      }

      if (/^\/(?:admin|login)(?:\/|$)/.test(pathname)) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }

      next();
    } catch (error) {
      server.config.logger.error(
        `[admin-gate] Middleware failed: ${error?.stack || error}`,
      );
      sendJsonError(res, 'Internal server error.');
    }
  };
}

export function devAdminGate() {
  return {
    name: 'portfolio-dev-admin-gate',
    apply: 'serve',
    configureServer(server) {
      loadGateEnvironment(server.config.root, server.config.mode, server.config.logger);
      server.middlewares.use(createGateMiddleware(server));
    },
  };
}
