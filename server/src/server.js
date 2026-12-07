import { app } from './app.js';
import { ensureInitialAdmin } from './auth.js';
import { pool } from './db.js';
import { config } from './config.js';

await pool.query('SELECT 1');
await ensureInitialAdmin();

const server = app.listen(config.port, () => {
  console.log(`Portal GAGR disponible en http://localhost:${config.port}`);
});

async function shutdown(signal) {
  console.log(`${signal}: cerrando servidor.`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
