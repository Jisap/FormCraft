# FormCraft

Aplicación web para **diseñar, personalizar, publicar y gestionar formularios
dinámicos** mediante un constructor visual. Proyecto personal / portfolio.

> Estado: **Fase 7 — Analítica y acabado** completada (visitas, conversión,
> gráficos, rate limiting y búsqueda por contenido de respuestas).
> Fases 0–6 también están completas (dashboard, constructor, renderer,
> publicación, respuestas y lógica condicional).

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19 + TypeScript estricto
- Tailwind CSS v4 + shadcn/ui (base Radix) + Lucide
- dnd-kit · Zustand · React Hook Form · Zod
- Prisma 7 + PostgreSQL (`@prisma/adapter-pg`)
- Better Auth
- Recharts
- Vitest + Testing Library + Playwright

## Requisitos

- Node.js 20.9+ (probado con 24)
- PostgreSQL 15+ (local, Docker o gestionado)

## Puesta en marcha

```bash
npm install
cp .env.example .env   # en Windows: Copy-Item .env.example .env
```

Edita `.env` con tu `DATABASE_URL` y un `BETTER_AUTH_SECRET` propio
(`openssl rand -base64 32`). El proyecto usa Supabase con el **session pooler**
(`:5432`) y `?sslmode=require`; la conexión directa de Supabase es solo IPv6.
Detalles en `docs/DATABASE.md`.

```bash
npm run db:generate    # genera el cliente Prisma
npm run db:migrate     # crea y aplica la migración inicial
npm run dev            # http://localhost:3000
```

Si usas una base de datos ya existente, ejecuta `npm run db:push` en lugar de
la migración.

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera Prisma y compila para producción |
| `npm start` | Servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sin emitir |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:watch` | Vitest en modo watch |
| `npm run test:e2e` | Playwright (requiere `npx playwright install`) |
| `npm run db:generate` | Genera el cliente Prisma |
| `npm run db:validate` | Valida `schema.prisma` |
| `npm run db:migrate` | Migración de desarrollo |
| `npm run db:push` | Sincroniza el esquema sin migración |
| `npm run db:studio` | Prisma Studio |

## Estructura

```
prisma/               Esquema y migraciones
src/
  app/                Rutas (auth, dashboard, editor, f/[slug], api)
  components/         ui/, layout/, shared/
  features/           Módulos: builder, renderer, form-engine, ...
  lib/                prisma, auth, validaciones, utilidades
  stores/             Estado del editor (Zustand)
  types/              Tipos transversales
docs/                 Documentación del proyecto
tests/                unit/, integration/, e2e/
```

## Documentación

- [Plan maestro](docs/MASTER_PLAN.md)
- [Memoria de sesión](docs/HANDOFF.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Base de datos](docs/DATABASE.md)
- [Form Schema](docs/FORM_SCHEMA.md)
- [Builder](docs/BUILDER.md)
- [Renderer](docs/RENDERER.md)
- [Publicación](docs/PUBLICATION.md)
- [Respuestas](docs/RESPONSES.md)
- [Testing](docs/TESTING.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](docs/CHANGELOG.md)

## Notas

- El cliente Prisma se genera en `src/generated/prisma` y no se versiona.
- La autenticación requiere una base de datos accesible para funcionar.
- `npm audit` reporta una vulnerabilidad **de desarrollo** en la cadena de
  `prisma` (`effect`, ReDoS en plantillas). No afecta al runtime; se resolverá
  al actualizar Prisma.
