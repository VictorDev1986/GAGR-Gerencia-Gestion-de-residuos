# Backend PostgreSQL y acceso al portal

Este servidor publica el portal estático, exige inicio de sesión y almacena el cronograma en PostgreSQL. Las contraseñas se guardan con `bcrypt`; la sesión viaja en una cookie `HttpOnly`, `SameSite=Lax` y, en producción, `Secure`.

## Requisitos

- Node.js 20 o superior
- PostgreSQL 14 o superior

## Instalación local

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run db:migrate
npm start
```

Edita `.env` antes de migrar: reemplaza obligatoriamente los valores de ejemplo. `SESSION_SECRET` debe contener al menos 32 caracteres y `ADMIN_PASSWORD`, al menos 12. En una base sin usuarios, el servidor crea el administrador definido por `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Luego abre `http://localhost:3000`; no abras los HTML directamente porque el acceso y las cookies dependen del servidor.

La aplicación usa la misma dirección del servidor para la API. Mantén `apiUrl: ''` en `js/postgresql-config.js`; así las cookies de sesión y el portal comparten el mismo origen.

## Roles

- `admin`: consulta y actualiza el cronograma; administra usuarios directamente en PostgreSQL durante esta primera versión.
- `editor`: consulta y actualiza el cronograma.
- `viewer`: solo consulta.

Para agregar un usuario, genera primero el hash con Node.js desde `server`:

```powershell
node -e "import('bcryptjs').then(async b => console.log(await b.hash(process.argv[1], 12)))" "CLAVE_SEGURA"
```

Después inserta el usuario con un cliente de PostgreSQL:

```sql
INSERT INTO app_users (email, display_name, password_hash, role)
VALUES ('usuario@aguasdebogota.com.co', 'Nombre Apellido', 'HASH_GENERADO', 'editor');
```

## Despliegue

1. Crea la base PostgreSQL y define las variables del archivo `.env.example` en el proveedor.
2. Ejecuta `npm ci` y `npm run db:migrate` como tarea de despliegue.
3. Inicia con `npm start`.
4. Publica el servicio únicamente por HTTPS y configura `NODE_ENV=production`.
5. No incluyas `.env`, `DATABASE_URL`, `SESSION_SECRET` ni contraseñas en el repositorio o en el frontend.

## API

- `POST /api/auth/login`: abre sesión con `{ email, password }`.
- `POST /api/auth/logout`: cierra la sesión.
- `GET /api/auth/me`: devuelve el usuario autenticado.
- `GET /api/contracts`: consulta el cronograma.
- `PUT /api/contracts`: reemplazo transaccional, solo `admin` y `editor`.
