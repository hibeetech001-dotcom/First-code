import {
  randomBytes,
  scrypt as scryptCallback,
} from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

const N = 16384;
const r = 8;
const p = 1;
const KEY_LENGTH = 64;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 1024;

const ROOT = path.resolve(import.meta.dirname, '..');
const ENV_FILE = path.join(ROOT, '.env');

function readPipedLines() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data.split(/\r?\n/)));
  });
}

function promptVisible(question) {
  return new Promise((resolve, reject) => {
    process.stdout.write(question);
    process.stdin.setRawMode?.(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    let value = '';

    const cleanup = () => {
      process.stdin.setRawMode?.(false);
      process.stdin.pause();
      process.stdin.removeListener('data', onData);
    };

    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\u0003') {
          cleanup();
          process.stdout.write('\n');
          reject(new Error('Cancelled.'));
          return;
        }
        if (char === '\r' || char === '\n' || char === '\u0004') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u007f' || char === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        if (char >= ' ') {
          value += char;
          process.stdout.write(char);
        }
      }
    };

    process.stdin.on('data', onData);
  });
}

function promptHidden(question) {
  return new Promise((resolve, reject) => {
    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    let value = '';

    const cleanup = () => {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeListener('data', onData);
    };

    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\u0003') {
          cleanup();
          process.stdout.write('\n');
          reject(new Error('Cancelled.'));
          return;
        }
        if (char === '\r' || char === '\n' || char === '\u0004') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u007f' || char === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        if (char >= ' ') {
          value += char;
          process.stdout.write('*');
        }
      }
    };

    process.stdin.on('data', onData);
  });
}

function validateEmail(value) {
  const email = value.trim();
  if (
    !email ||
    email.length > 320 ||
    !/^[^\s@'"`#$]+@[^\s@'"`#$]+\.[^\s@'"`#$]+$/.test(email)
  ) {
    throw new Error('Enter a valid email address.');
  }
  return email.toLowerCase();
}

async function hashPassword(password) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
    );
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`,
    );
  }

  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEY_LENGTH, {
    N,
    r,
    p,
    maxmem: 128 * 1024 * 1024,
  });
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

/**
 * Replace the managed admin variables in an existing .env file while keeping
 * unrelated lines (such as VITE_CONTACT_ENDPOINT) intact.
 */
export function upsertAdminEnv(existing, values) {
  const source = existing && existing.charCodeAt(0) === 0xfeff ? existing.slice(1) : existing || '';
  const managed = new Set(['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'AUTH_SECRET']);
  const kept = [];

  for (const line of source.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (match && managed.has(match[1])) continue;
    kept.push(line);
  }

  while (kept.length > 0 && kept[kept.length - 1].trim() === '') kept.pop();

  if (kept.length > 0) kept.push('');
  kept.push('# Admin login gate (created by npm run setup-admin; .env is gitignored)');
  kept.push(`ADMIN_EMAIL=${values.ADMIN_EMAIL}`);
  kept.push(`ADMIN_PASSWORD_HASH=${values.ADMIN_PASSWORD_HASH}`);
  kept.push(`AUTH_SECRET=${values.AUTH_SECRET}`);

  return `${kept.join('\n')}\n`;
}

async function main() {
  console.log('Set up local admin sign-in for /admin.');
  console.log('Credentials are stored in .env (gitignored) as a scrypt hash and signing secret.\n');

  const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const lines = interactive ? null : await readPipedLines();

  const ask = async (question) => {
    if (lines) {
      process.stdout.write(`${question}\n`);
      return lines.shift() ?? '';
    }
    return promptVisible(question);
  };

  const askHidden = async (question) => {
    if (lines) {
      process.stdout.write(`${question}\n`);
      return lines.shift() ?? '';
    }
    return promptHidden(question);
  };

  const email = validateEmail(await ask('Admin email: '));
  const password = await askHidden(
    `Password (${MIN_PASSWORD_LENGTH}+ characters): `,
  );
  const confirmation = await askHidden('Confirm password: ');

  if (password !== confirmation) {
    throw new Error('Passwords do not match.');
  }

  const passwordHash = await hashPassword(password);
  const secret = randomBytes(32).toString('base64url');

  const existing = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8') : '';
  const next = upsertAdminEnv(existing, {
    ADMIN_EMAIL: email,
    ADMIN_PASSWORD_HASH: passwordHash,
    AUTH_SECRET: secret,
  });

  writeFileSync(ENV_FILE, next, { encoding: 'utf8', mode: 0o600 });

  console.log('\nAdmin sign-in saved to .env (gitignored).');
  console.log(`  Email: ${email}`);
  console.log('  Password: stored as a scrypt hash');
  console.log('\nNext steps:');
  console.log('  1. Run "npm run dev" (restart it if it is already running).');
  console.log('  2. Open http://localhost:5173/admin and sign in.');
  console.log('  3. For Vercel, add the same ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and AUTH_SECRET');
  console.log('     values from .env to the project Environment Variables before deploying.');
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (invokedDirectly) {
  try {
    await main();
  } catch (error) {
    console.error(`\n${error.message}`);
    process.exit(1);
  }
}
