// Genera server/.env con un SESSION_SECRET criptográficamente seguro.
// Uso: npm run setup:env
import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, '.env');

const template = readFileSync(path.join(root, '.env.example'), 'utf8');

// Si ya existe, no se sobrescribe: solo se agrega DATABASE_URL cuando falta.
if (existsSync(target)) {
  const line = template.match(/^DATABASE_URL=.*$/m)[0];
  if (/^DATABASE_URL=/m.test(readFileSync(target, 'utf8'))) {
    console.log('✔ server/.env ya está completo, no se modifica.');
  } else {
    appendFileSync(target, `\n${line}\n`);
    console.log('✔ Se agregó DATABASE_URL a tu server/.env (lo demás no cambió).');
  }
  process.exit(0);
}

const secret = randomBytes(48).toString('hex');
writeFileSync(target, template.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${secret}`), {
  mode: 0o600,
});
console.log('✔ server/.env creado con un SESSION_SECRET nuevo.');
