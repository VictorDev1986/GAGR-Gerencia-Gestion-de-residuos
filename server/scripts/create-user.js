import bcrypt from 'bcryptjs';
import { pool } from '../src/db.js';

const allowedRoles = new Set(['admin', 'editor', 'viewer']);

function option(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? String(process.argv[index + 1] || '').trim() : '';
}

if (process.argv.includes('--help')) {
  console.log('Uso: npm run user:create -- --email CORREO --name "NOMBRE" --role viewer');
  console.log('La contraseña se recibe mediante la variable temporal GAGR_NEW_USER_PASSWORD.');
  process.exit(0);
}

const email = option('email').toLowerCase();
const displayName = option('name');
const role = option('role');
const password = String(process.env.GAGR_NEW_USER_PASSWORD || '');

if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Debes indicar un correo válido con --email.');
if (!displayName) throw new Error('Debes indicar el nombre con --name.');
if (!allowedRoles.has(role)) throw new Error('El rol debe ser admin, editor o viewer.');
if (password.length < 12) throw new Error('La contraseña debe tener al menos 12 caracteres.');

try {
  const existing = await pool.query(
    'SELECT id FROM app_users WHERE LOWER(email) = $1 LIMIT 1',
    [email],
  );
  if (existing.rowCount) throw new Error(`Ya existe un usuario con el correo ${email}.`);

  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO app_users (email, display_name, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, display_name, role, active`,
    [email, displayName, passwordHash, role],
  );
  console.log('Usuario creado correctamente:');
  console.table(rows);
} finally {
  await pool.end();
}
