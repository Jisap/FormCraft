# Changelog

## 2026-12-08 — Fase 1: Dashboard y CRUD

- Rutas de autenticación `/(auth)/login` y `/(auth)/register` con Better Auth.
- Layout protegido del dashboard con navegación lateral, versión móvil y menú
  de usuario con cierre de sesión.
- Páginas `/(dashboard)/dashboard`, `/forms` y `/settings`.
- Panel con contadores (formularios, publicados, borradores, respuestas) y
  actividad reciente.
- CRUD de formularios con Server Actions: crear, renombrar, duplicar y eliminar
  (con validación Zod y comprobación de propiedad).
- Listado con búsqueda por título o slug, estados y acciones por tarjeta.
- Componentes shadcn añadidos: input, label, card, dialog, alert-dialog,
  dropdown-menu, sonner, badge, separator y skeleton.
- Pruebas unitarias de utilidades (slug, título duplicado, esquema inicial).
- E2E de Playwright del flujo completo + configuración `playwright.config.ts`.
- `DATABASE_URL` ajustada a `uselibpqcompat=true&sslmode=require` para el
  pooler de Supabase tras el certificado autofirmado de la cadena TLS.

## 2026-12-08 — Fase 0 cerrada (base de datos real)

- Base de datos Prisma Postgres/Supabase conectada mediante Supavisor
  (session pooler, `eu-west-1`) con `sslmode=require`.
- Migración inicial `20261208154419_init` creada y aplicada.
- Registro y login de Better Auth verificados de extremo a extremo contra la
  base real (`/api/auth/sign-up/email`, `/api/auth/sign-in/email`,
  `/api/auth/get-session`).
- Usuario de prueba eliminado tras la verificación.
- Documentación de conexión actualizada (`docs/DATABASE.md`, `docs/HANDOFF.md`,
  `.env.example`).

## 2026-12-08 — Fase 0

- Proyecto Next.js 16.5.1 + React 19.3.1 + TypeScript estricto.
- Tailwind CSS v4 y shadcn/ui con base Radix (`radix-nova`).
- Dependencias: dnd-kit, Zustand, React Hook Form, Zod, Recharts, Lucide.
- Prisma 7 con generador `prisma-client` y adaptador `@prisma/adapter-pg`.
- Esquema inicial: User, Session, Account, Verification, Form, FormVersion,
  FormResponse, FormVisit, Media.
- Better Auth configurado con email/contraseña y handler en `/api/auth`.
- Contrato `FormSchema` con Zod y pruebas unitarias.
- Vitest, Testing Library y Playwright instalados.
- Estructura modular y documentación base.
