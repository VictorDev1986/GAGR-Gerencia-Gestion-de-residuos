import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { pool } from './db.js';

export const SESSION_COOKIE = 'gagr_session';

function publicUser(user) {
  return {
    id: Number(user.id),
    email: user.email,
    name: user.display_name,
    role: user.role,
  };
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: config.sessionTtlHours * 60 * 60 * 1000,
  };
}

export function createSession(user) {
  return jwt.sign(
    { sub: String(user.id), role: user.role, type: 'session' },
    config.sessionSecret,
    { expiresIn: `${config.sessionTtlHours}h`, issuer: 'gagr-portal', audience: 'gagr-web' },
  );
}

export async function authenticateCredentials(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) return null;
  const { rows } = await pool.query(
    `SELECT id, email, display_name, password_hash, role
       FROM app_users
      WHERE LOWER(email) = $1 AND active = TRUE
      LIMIT 1`,
    [normalizedEmail],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(String(password), user.password_hash))) return null;
  await pool.query('UPDATE app_users SET last_login_at = NOW() WHERE id = $1', [user.id]);
  return publicUser(user);
}

export async function optionalUser(req, _res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.sessionSecret, {
      issuer: 'gagr-portal',
      audience: 'gagr-web',
    });
    const { rows } = await pool.query(
      `SELECT id, email, display_name, role
         FROM app_users
        WHERE id = $1 AND active = TRUE
        LIMIT 1`,
      [payload.sub],
    );
    if (rows[0]) req.user = publicUser(rows[0]);
  } catch {
    req.invalidSession = true;
  }
  next();
}

export function requireApiUser(req, res, next) {
  if (req.user) return next();
  res.status(401).json({ ok: false, error: 'Debes iniciar sesión.' });
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ ok: false, error: 'Debes iniciar sesión.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ ok: false, error: 'Tu usuario no tiene permiso para realizar esta acción.' });
    }
    next();
  };
}

export async function ensureInitialAdmin() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM app_users');
  if (rows[0].total > 0) return;
  if (!config.adminEmail || !config.adminPassword) {
    console.warn('No hay usuarios. Define ADMIN_EMAIL y ADMIN_PASSWORD para crear el administrador inicial.');
    return;
  }
  if (config.adminPassword === 'cambia-esta-clave-inicial') {
    throw new Error('Debes cambiar el valor de ejemplo de ADMIN_PASSWORD antes de iniciar.');
  }
  if (config.adminPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 12 caracteres.');
  }
  const hash = await bcrypt.hash(config.adminPassword, 12);
  await pool.query(
    `INSERT INTO app_users (email, display_name, password_hash, role)
     VALUES ($1, $2, $3, 'admin')`,
    [config.adminEmail, 'Administrador', hash],
  );
  console.log(`Administrador inicial creado: ${config.adminEmail}`);
}
