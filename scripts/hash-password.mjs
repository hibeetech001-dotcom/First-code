import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

const N = 16384;
const r = 8;
const p = 1;
const KEY_LENGTH = 64;

function readFromStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data.replace(/\r?\n$/, '')));
  });
}

function promptHidden(question) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      readFromStdin().then(resolve);
      return;
    }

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

const args = process.argv.slice(2);
if (args.length > 1) {
  console.error('Usage: npm run hash-password -- "your password"');
  process.exit(1);
}

if (args.length === 1) {
  console.warn(
    'Note: passing the password as an argument may leave it in your shell history.',
  );
}

let password = args[0];
if (!password) {
  password = await promptHidden('Password: ');
}

if (password.length < 12) {
  console.error('Password must be at least 12 characters long.');
  process.exit(1);
}
if (password.length > 1024) {
  console.error('Password must be 1024 characters or fewer.');
  process.exit(1);
}

const salt = randomBytes(16);
const hash = await scrypt(password, salt, KEY_LENGTH, {
  N,
  r,
  p,
  maxmem: 128 * 1024 * 1024,
});

const encoded = `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${hash.toString('base64url')}`;

console.log('');
console.log('Add this value to Vercel as ADMIN_PASSWORD_HASH:');
console.log('');
console.log(encoded);
console.log('');
console.log('Keep it secret. To change the password, generate a new hash and redeploy.');
