# Changelog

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
