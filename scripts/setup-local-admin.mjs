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

function validateGithubToken(value) {
  const token = value.trim();
  if (
    token.length < 20 ||
    token.length > 512 ||
    /[\s\u0000-\u001f\u007f]/.test(token)
  ) {
    throw new Error(
      'That does not look like a GitHub access token. Create a fine-grained token and paste the whole value.',
    );
  }
  return token;
}

/** Read one simple KEY=value entry from an existing .env file. */
export function readEnvValue(source, key) {
  for (const line of (source || '').split(/\r?\n/)) {
    const match = line.match(
      new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=\\s*(.*)$`),
    );
    if (!match) continue;
    let value = match[1].trim();
    if (
      value.length >= 2 &&
      (value[0] === '"' || value[0] === "'") &&
      value.endsWith(value[0])
    ) {
      value = value.slice(1, -1);
    } else {
      const comment = value.search(/\s#/);
      if (comment !== -1) value = value.slice(0, comment).trim();
    }
    return value;
  }
  return '';
}

/**
 * Replace the managed admin variables in an existing .env file while keeping
 * unrelated lines (such as VITE_CONTACT_ENDPOINT) intact. A blank
 * GITHUB_CMS_TOKEN leaves any existing token in place.
 */
export function upsertAdminEnv(existing, values) {
  const source = existing && existing.charCodeAt(0) === 0xfeff ? existing.slice(1) : existing || '';
  const managed = new Set(['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'AUTH_SECRET']);
  if (values.GITHUB_CMS_TOKEN) managed.add('GITHUB_CMS_TOKEN');
  const kept = [];

  for (const line of source.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (match && managed.has(match[1])) continue;
    kept.push(line);
  }

  while (kept.length > 0 && kept[kept.length - 1].trim() === '') kept.pop();

  if (kept.length > 0) kept.push('');
  kept.push('# Admin login gate and CMS connection (created by npm run setup-admin; .env is gitignored)');
  kept.push(`ADMIN_EMAIL=${values.ADMIN_EMAIL}`);
  kept.push(`ADMIN_PASSWORD_HASH=${values.ADMIN_PASSWORD_HASH}`);
  kept.push(`AUTH_SECRET=${values.AUTH_SECRET}`);
  if (values.GITHUB_CMS_TOKEN) {
    kept.push(`GITHUB_CMS_TOKEN=${values.GITHUB_CMS_TOKEN}`);
  }

  return `${kept.join('\n')}\n`;
}

async function main() {
  console.log('Set up local admin sign-in for /admin.');
  console.log('Credentials are stored in .env (gitignored) as a scrypt hash, a signing secret,');
  console.log('and your GitHub token for saving content.\n');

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

  const existing = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8') : '';
  const existingToken = readEnvValue(existing, 'GITHUB_CMS_TOKEN');

  console.log(
    '\nThe content manager saves by committing to GitHub. Create a fine-grained token at\n' +
      'https://github.com/settings/personal-access-tokens/new for hibeetech001-dotcom/First-code\n' +
      'with Contents: Read and write. It is stored only in .env (gitignored).',
  );

  const tokenPrompt = existingToken
    ? `GitHub token (leave blank to keep the current token): `
    : `GitHub token (leave blank to add it later): `;
  const tokenInput = (await askHidden(tokenPrompt)).trim();
  const githubToken = tokenInput ? validateGithubToken(tokenInput) : '';
  const hasToken = Boolean(githubToken || existingToken);

  const passwordHash = await hashPassword(password);
  const secret = randomBytes(32).toString('base64url');

  const next = upsertAdminEnv(existing, {
    ADMIN_EMAIL: email,
    ADMIN_PASSWORD_HASH: passwordHash,
    AUTH_SECRET: secret,
    GITHUB_CMS_TOKEN: githubToken,
  });

  writeFileSync(ENV_FILE, next, { encoding: 'utf8', mode: 0o600 });

  console.log('\nAdmin sign-in saved to .env (gitignored).');
  console.log(`  Email: ${email}`);
  console.log('  Password: stored as a scrypt hash');
  console.log(
    hasToken
      ? `  GitHub token: ${githubToken ? 'saved' : 'kept from existing .env'}`
      : '  GitHub token: not set yet',
  );
  console.log('\nNext steps:');
  console.log('  1. Run "npm run dev" (restart it if it is already running).');
  console.log('  2. Open http://localhost:5173/admin and sign in with your email and password.');
  console.log('     The content manager opens directly; there is no separate GitHub login screen.');
  console.log('  3. For Vercel, add ADMIN_EMAIL, ADMIN_PASSWORD_HASH, AUTH_SECRET, and');
  console.log('     GITHUB_CMS_TOKEN from .env to the project Environment Variables.');
  if (!hasToken) {
    console.log(
      '\nNote: until GITHUB_CMS_TOKEN is set, /admin will show GitHub setup steps after you sign in.',
    );
  }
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
