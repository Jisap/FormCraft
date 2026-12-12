# Base de datos

PostgreSQL + Prisma 7. Esquema en `prisma/schema.prisma`. La URL se define en
`prisma7.config.ts` a partir de `DATABASE_URL`.

## Conexión (Supabase)

El proyecto usa Supabase con **Supavisor session pooler**, porque la conexión
directa (`db.<ref>.supabase.co`) es solo IPv6:

```
postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require
```

- `:5432` (session) → desarrollo y migraciones.
- `:6543` (transaction) → aplicaciones serverless; añadir
  `?pgbouncer=true&connection_limit=1` y usar una URL directa aparte para
  migraciones.
- La contraseña solo vive en `.env`; nunca en el repositorio.
- Migración inicial aplicada: `prisma/migrations/20261208154419_init`.
- Publicación: `prisma/migrations/20261212155000_add_published_version`.

## Entidades

### User

Campos requeridos por Better Auth: `id`, `name`, `email` (único),
`emailVerified`, `image`, `createdAt`, `updatedAt`.

### Session / Account / Verification

Tablas estándar de Better Auth. `Session` y `Account` se eliminan en cascada
con el usuario. `Session.token` es único.

### Form

`id`, `title`, `description`, `slug` (único), `status`, `ownerId`,
`draftSchema` (JSON), `publishedVersionId` (único), `createdAt`, `updatedAt`.

- `status`: `DRAFT` | `PUBLISHED` | `ARCHIVED`.
- El borrador editable vive en `draftSchema`.
- `publishedVersionId` apunta a la `FormVersion` visible en `/f/[slug]`. Es
  nulable y único; al borrar la versión queda en `NULL` (`SetNull`).
- `ownerId` → `User` con borrado en cascada.

### FormVersion

`id`, `formId`, `version`, `schema` (JSON), `publishedAt`, `createdAt`.

- Único por `(formId, version)`.
- El `schema` de una versión publicada es **inmutable**.
- Se elimina en cascada con el formulario.

### FormResponse

`id`, `formId`, `formVersionId`, `answers` (JSON), `metadata` (JSON),
`submittedAt`.

- `formVersionId` es obligatorio: toda respuesta conoce su versión.
- La versión usa `onDelete: Restrict` para no perder trazabilidad.

### FormVisit

`id`, `formId`, `formVersionId?`, `metadata`, `visitedAt`.

- Evento anónimo o seudónimo; sin datos personales innecesarios.
- La versión es opcional (`SetNull`).

### Media

`id`, `ownerId`, `fileName`, `fileUrl`, `mimeType`, `size`, `createdAt`.

## Convenciones

- IDs `cuid()` para entidades propias; Better Auth gestiona los suyos.
- Fechas en UTC.
- JSON validado con Zod antes de persistir.
- No guardar HTML/JS de usuario sin sanitizar.
- Las respuestas conservan la versión con la que se crearon.

## Comandos

```bash
npm run db:generate   # genera el cliente
npm run db:validate   # valida el esquema
npm run db:migrate    # crea y aplica migraciones (desarrollo)
npm run db:push       # sincroniza sin migración
npm run db:studio     # abre Prisma Studio
```

En CI/producción usar `prisma migrate deploy`.
