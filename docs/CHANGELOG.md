# Changelog

## 2026-12-09 ? Fase 2 (inicio): constructor/editor

- Acceso al editor desde `/forms` (acci?n "Editar" y enlace en el t?tulo).
- Ruta protegida `/(dashboard)/editor/[formId]` con carga por `id` + `ownerId`.
- Shell inicial del builder (Split Editor de 3 paneles: campos, lienzo, propiedades).
- Registro centralizado de tipos de campo (`src/features/builder/registry.ts`).
- Operaciones puras sobre `FormSchema` (a?adir, eliminar, actualizar, reordenar).
- Panel de propiedades editable seg?n tipo de campo.
- Reordenaci?n de campos con drag & drop (dnd-kit).
- Guardado de borrador con Server Action validada con Zod + autosave (debounce) y guardado manual.
- Componentes shadcn a?adidos: `textarea`, `switch`.
- Tests unitarios del builder (registro y operaciones de esquema); suite total: 19 tests.

## 2026-12-08 ? Fase 1: Dashboard y CRUD

- Rutas de autenticaci?n `/(auth)/login` y `/(auth)/register` con Better Auth.
- Layout protegido del dashboard con navegaci?n lateral, versi?n m?vil y men?
  de usuario con cierre de sesi?n.
- P?ginas `/(dashboard)/dashboard`, `/forms` y `/settings`.
- Panel con contadores (formularios, publicados, borradores, respuestas) y
  actividad reciente.
- CRUD de formularios con Server Actions: crear, renombrar, duplicar y eliminar
  (con validaci?n Zod y comprobaci?n de propiedad).
- Listado con b?squeda por t?tulo o slug, estados y acciones por tarjeta.
- Componentes shadcn a?adidos: input, label, card, dialog, alert-dialog,
  dropdown-menu, sonner, badge, separator y skeleton.
- Pruebas unitarias de utilidades (slug, t?tulo duplicado, esquema inicial).
- E2E de Playwright del flujo completo + configuraci?n `playwright.config.ts`.
- `DATABASE_URL` ajustada a `uselibpqcompat=true&sslmode=require` para el
  pooler de Supabase tras el certificado autofirmado de la cadena TLS.

## 2026-12-08 ? Fase 0 cerrada (base de datos real)

- Base de datos Prisma Postgres/Supabase conectada mediante Supavisor
  (session pooler, `eu-west-1`) con `sslmode=require`.
- Migraci?n inicial `20261208154419_init` creada y aplicada.
- Registro y login de Better Auth verificados de extremo a extremo contra la
  base real (`/api/auth/sign-up/email`, `/api/auth/sign-in/email`,
  `/api/auth/get-session`).
- Usuario de prueba eliminado tras la verificaci?n.
- Documentaci?n de conexi?n actualizada (`docs/DATABASE.md`, `docs/HANDOFF.md`,
  `.env.example`).

## 2026-12-08 ? Fase 0

- Proyecto Next.js 16.5.1 + React 19.3.1 + TypeScript estricto.
- Tailwind CSS v4 y shadcn/ui con base Radix (`radix-nova`).
- Dependencias: dnd-kit, Zustand, React Hook Form, Zod, Recharts, Lucide.
- Prisma 7 con generador `prisma-client` y adaptador `@prisma/adapter-pg`.
- Esquema inicial: User, Session, Account, Verification, Form, FormVersion,
  FormResponse, FormVisit, Media.
- Better Auth configurado con email/contrase?a y handler en `/api/auth`.
- Contrato `FormSchema` con Zod y pruebas unitarias.
- Vitest, Testing Library y Playwright instalados.
- Estructura modular y documentaci?n base.
