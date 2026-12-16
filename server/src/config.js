import 'dotenv/config';

function required(name) {
  const value = String(process.env[name] || '').trim();
  if (!value) throw new Error(`Falta la variable de entorno ${name}.`);
  return value;
}

const sessionSecret = required('SESSION_SECRET');
if (sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET debe tener al menos 32 caracteres.');
}

export const config = Object.freeze({
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: required('DATABASE_URL'),
  databaseSsl: String(process.env.DATABASE_SSL || '').toLowerCase() === 'true',
  sessionSecret,
  sessionTtlHours: Math.max(1, Number(process.env.SESSION_TTL_HOURS) || 8),
  adminEmail: String(process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: String(process.env.ADMIN_PASSWORD || ''),
});
