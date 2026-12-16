import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import {
  SESSION_COOKIE,
  authenticateCredentials,
  createSession,
  optionalUser,
  requireApiUser,
  requireRole,
  sessionCookieOptions,
} from './auth.js';
import { getContracts, replaceContracts } from './contracts.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(optionalUser);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { ok: false, error: 'Demasiados intentos. Espera 15 minutos antes de volver a intentar.' },
});

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/login', loginLimiter, async (req, res, next) => {
  try {
    const user = await authenticateCredentials(req.body?.email, req.body?.password);
    if (!user) return res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos.' });
    res.cookie(SESSION_COOKIE, createSession(user), sessionCookieOptions());
    res.json({ ok: true, user });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { ...sessionCookieOptions(), maxAge: undefined });
  res.json({ ok: true });
});

app.get('/api/auth/me', requireApiUser, (req, res) => {
  res.json({ ok: true, user: req.user });
});

app.get('/api/contracts', requireApiUser, async (_req, res, next) => {
  try {
    res.json({ ok: true, ...(await getContracts()) });
  } catch (error) {
    next(error);
  }
});

app.put('/api/contracts', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    res.json({ ok: true, ...(await replaceContracts(req.body?.contratos)) });
  } catch (error) {
    if (/obligatorio|formato|máximo|supera|repetido|contratos debe/i.test(error.message)) {
      return res.status(400).json({ ok: false, error: error.message });
    }
    next(error);
  }
});

app.get('/login.html', (req, res) => {
  if (req.user) return res.redirect('/');
  res.sendFile(path.join(rootDir, 'login.html'));
});

app.get('/js/login.js', (_req, res) => res.sendFile(path.join(rootDir, 'js', 'login.js')));
app.get('/assets/logo-aguas-bogota-horizontal.png', (_req, res) => {
  res.sendFile(path.join(rootDir, 'assets', 'logo-aguas-bogota-horizontal.png'));
});
app.get('/assets/logo-aguas-bogota-naranja.png', (_req, res) => {
  res.sendFile(path.join(rootDir, 'assets', 'logo-aguas-bogota-naranja.png'));
});
app.get('/assets/preview.png', (_req, res) => {
  res.sendFile(path.join(rootDir, 'assets', 'preview.png'));
});

app.use((req, res, next) => {
  if (req.user) return next();
  if (req.path.startsWith('/api/')) return res.status(401).json({ ok: false, error: 'Debes iniciar sesión.' });
  res.redirect(`/login.html?next=${encodeURIComponent(req.originalUrl || '/')}`);
});

app.get('/', (_req, res) => res.redirect('/index.html?backend=postgresql'));
app.get('/index.html', (_req, res) => res.sendFile(path.join(rootDir, 'index.html')));
app.get('/cronograma-tableros.html', (_req, res) => res.sendFile(path.join(rootDir, 'cronograma-tableros.html')));
app.use('/assets', express.static(path.join(rootDir, 'assets'), { index: false, dotfiles: 'deny' }));
app.use('/data', express.static(path.join(rootDir, 'data'), { index: false, dotfiles: 'deny' }));
app.use('/js', express.static(path.join(rootDir, 'js'), { index: false, dotfiles: 'deny' }));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ ok: false, error: 'Ruta no encontrada.' });
  res.status(404).send('Página no encontrada.');
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ ok: false, error: 'Ocurrió un error interno en el servidor.' });
});
