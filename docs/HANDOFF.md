# Memoria de sesión

**Fecha:** 2026-12-08
**Estado del proyecto:** Fase 1 completada (dashboard, auth UI y CRUD de formularios)
**Directorio:** `D:\React-Utilidades\next16-formcraft`

Este archivo es la memoria de continuidad. Antes de retomar, leer también
`docs/MASTER_PLAN.md` (fuente de verdad) y `docs/ROADMAP.md`.

---

## 1. Qué está hecho

- Scaffold Next.js **16.5.1** + React 19.3.1 + TypeScript estricto en la raíz
  (no hay subcarpeta `formcraft/`; el proyecto es el directorio actual).
- Tailwind CSS v4.3.3 (sin `tailwind.config`; tokens en `src/app/globals.css`).
- shadcn/ui inicializado con **base Radix**, preset `radix-nova`
  (`components.json` → `"style": "radix-nova"`).
- Dependencias de aplicación:
  dnd-kit, Zustand 5, React Hook Form 7, `@hookform/resolvers` 7, Zod 4,
  `better-auth` 1.7, Recharts 3, Lucide, `@prisma/adapter-pg`, `pg`.
- Testing: Vitest 5 + jsdom + Testing Library + `@playwright/test`
  (Chromium instalado; E2E configurado en `playwright.config.ts`).
- Prisma 7.10.1 con generador `prisma-client`, salida en `src/generated/prisma`
  (ignorada por git) y adaptador `PrismaPg`.
- `prisma/schema.prisma` con: `User`, `Session`, `Account`, `Verification`,
  `Form`, `FormVersion`, `FormResponse`, `FormVisit`, `Media` y `FormStatus`.
- `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/auth-client.ts`,
  `/api/auth/[...all]` con Better Auth (email + contraseña).
- Contrato `FormSchema` Zod en `src/lib/validations/form-schema.ts`
  (15 tipos de campo, reglas condicionales, unicidad de IDs) + 4 tests.
- Estructura modular `src/features/*` creada; las rutas del dashboard ya
  generan páginas reales.
- Docs base creadas en `docs/` y README en español.
- Landing actualizada con enlaces reales a `/login` y `/register`.
- `.env` local creado con secreto aleatorio; `.env.example` versionable.
  `.env*` está ignorado salvo `.env.example`.
- PostgreSQL real (Supabase, vía Supavisor session pooler) conectada y migrada;
  auth email/contraseña probado de extremo a extremo.
- **Fase 1:**
  - `/(auth)/login` y `/(auth)/register` con Better Auth.
  - Layout protegido `(dashboard)` con navegación lateral/móvil y menú de
    usuario (cerrar sesión).
  - `/dashboard` con contadores y actividad reciente.
  - `/forms` con búsqueda y CRUD completo (crear, renombrar, duplicar,
    eliminar) mediante Server Actions.
  - `/settings` con datos de la cuenta.
  - Toasts (sonner) y diálogos de confirmación.

### Comprobaciones que pasan

```
npm run lint       ✅
npm run typecheck  ✅
npm test           ✅ 12/12
npm run build      ✅
npx prisma validate ✅
npx prisma migrate status ✅ (1 migración, esquema al día)
npm run test:e2e   ✅ 1/1 (registro → CRUD → logout → ruta protegida)
auth E2E (sign-up / sign-in / get-session) ✅
```

### Base de datos

- **Proveedor:** Supabase (proyecto `lctpxoudvfbznabqygor`).
- **Conexión:** Supavisor **session pooler** en
  `aws-0-eu-west-1.pooler.supabase.com:5432`, usuario
  `postgres.lctpxoudvfbznabqygor`,
  `?uselibpqcompat=true&sslmode=require`.
  - La conexión directa (`db.<ref>.supabase.co`) es solo IPv6 y este equipo no
    tiene IPv6, por eso se usa el pooler.
  - El pooler de transacciones (`:6543`) queda para despliegues/serverless; en
    local se usa el de sesión (`:5432`) porque soporta migraciones.
- **Migración:** `prisma/migrations/20261208154419_init` aplicada.
- **Auth:** registro, login y sesión probados con curl contra `next dev`;
  el usuario de prueba se borró al terminar. Better Auth exige cabecera
  `Origin` en las peticiones de escritura (si falta devuelve 403).

---

## 2. Decisiones técnicas (importantes)

1. **Radix, no Base UI.** shadcn v4 instala Base UI por defecto. Se
   reinicializó con `npx shadcn@latest init -b radix -p nova -f`.
   Usar siempre `npx shadcn@latest add <componente>`; mantendrá Radix.
2. **shadcn v4 usa el paquete `cn`** (`import { cn } from "cn"`) en lugar de
   `clsx` + `tailwind-merge`. No cambiar `src/lib/utils.ts` sin motivo.
3. **Prisma 7 requiere driver adapter.** El cliente se crea en
   `src/lib/prisma.ts` con `PrismaPg` y `DATABASE_URL`.
4. **Config de Prisma:** el archivo generado es `prisma7.config.ts` (así lo
   nombra Prisma 7.10) y el CLI lo carga automáticamente. No renombrarlo a
   `prisma.config.ts` sin verificar.
5. **`@vitejs/plugin-react` v5**, no v6: la v6 exige Babel 8 y choca con la
   cadena de shadcn (Babel 7). No actualizar a v6 sin resolver el conflicto.
6. **ESLint 10** genera warnings de peer deps con `eslint-plugin-import/react`
   (declaran soporte hasta ESLint 9). Funciona; no hacer `audit fix --force`.
7. **Next 16 tiene cambios respecto a versiones anteriores.** Documentación
   local disponible en `node_modules/next/dist/docs/`. Leerla antes de escribir
   código nuevo (p. ej. `cacheComponents`, `partialPrefetching`, tipos
   `LayoutProps`, Route Handlers).
8. **`npm run build` ejecuta `prisma generate` primero.** El cliente generado
   no se versiona.
9. **Vitest config renombrada a `vitest.config.mts`** para evitar el warning de
   CJS/ESM.
10. **Vulnerabilidad conocida:** `npm audit` reporta 1 high en la cadena de
    desarrollo de `prisma` (`effect`, ReDoS en `Schema.TemplateLiteral`). No
    afecta al runtime. Se resolverá al subir Prisma; no aplicar `--force`.
11. **Supabase exige pooler en este equipo.** La conexión directa
    `db.<ref>.supabase.co` es solo IPv6 y aquí no hay IPv6 global; usar
    Supavisor (`aws-0-eu-west-1.pooler.supabase.com:5432`,
    `?sslmode=require`). El puerto `6543` (transaction pooler) no sirve para
    `prisma migrate dev`.
12. **Better Auth CSRF:** las peticiones de escritura sin cabecera `Origin`
    devuelven `403 MISSING_OR_NULL_ORIGIN`. Los clientes del navegador la envían
    solos; tenerlo en cuenta en pruebas con curl.
13. **`create-db` de Prisma quedó descartado** por una caída persistente del
    backend (Cloudflare 1016 en `/regions` y `/create`). Se usó Supabase.
14. **Cache Components + sesión:** el layout del dashboard envuelve la lectura
    de sesión en `<Suspense>` y las páginas que leen sesión/BD exportan
    `instant = false`. Sin eso, Next avisa de datos sin cachear durante la
    prerenderización. No añadir `use cache` hasta que haga falta.
15. **TLS de Supabase:** usar `?uselibpqcompat=true&sslmode=require`. Con
    `pg` 8.23, `sslmode=require` se trata como `verify-full` y el pooler de
    Supabase falla con "self-signed certificate in certificate chain".
16. **Server Actions del dashboard** (`src/features/dashboard/actions.ts`)
    validan con Zod, llaman a `requireSession()` y filtran siempre por `ownerId`.
    Devuelven `ActionResult` en lugar de lanzar errores al cliente.
17. **E2E:** `playwright.config.ts` arranca `npm run dev` y usa Chromium. El
    test crea un usuario temporal y lo elimina en `afterAll` con `pg`. Los
    navegadores de Playwright se instalaron manualmente.

---

## 3. Bloqueo actual

**Ninguno.** La Fase 1 está cerrada: dashboard, auth UI y CRUD de formularios
funcionando contra la base real.

Notas operativas:

- El proyecto Supabase es gratuito; si se pausa por inactividad, la primera
  conexión puede tardar o fallar hasta reanudarlo desde el panel.
- Para producción/serverless, valorar cambiar `DATABASE_URL` al pooler de
  transacciones (`:6543`) con `?pgbouncer=true&connection_limit=1` y usar una
  `DIRECT_URL` para migraciones. En local no es necesario.
- La contraseña de la base vive solo en `.env` (ignorado por Git). Si se rota,
  actualizar `DATABASE_URL`.

## 4. Fase 2 — reglas a respetar

Empezar la **Fase 2** (constructor / Split Editor) según
`docs/ROADMAP.md` y `docs/MASTER_PLAN.md`.

- Ruta `/editor/[formId]`; el estado de edición vive en Zustand y no debe
  confundirse con el esquema persistido.
- Registro centralizado de tipos de campo; no dispersar condicionales por tipo.
- No implementar Renderer/Publicación/Respuestas todavía.
- Guardado con Server Actions, validación Zod en servidor y control de
  concurrencia.
- Añadir tests de la lógica nueva y actualizar `docs/CHANGELOG.md`.

---

## 5. Mapa rápido de archivos clave

| Archivo | Contenido |
| --- | --- |
| `prisma/schema.prisma` | Modelo de datos completo |
| `prisma/migrations/20261208154419_init` | Migración inicial aplicada |
| `prisma7.config.ts` | Config del CLI de Prisma |
| `src/lib/prisma.ts` | Cliente Prisma singleton con adapter PG |
| `src/lib/auth.ts` | Config de Better Auth |
| `src/lib/auth-server.ts` | Sesión en servidor (`requireSession`) |
| `src/features/dashboard/actions.ts` | Server Actions del CRUD |
| `src/features/dashboard/lib.ts` | Slug, esquema inicial y utilidades |
| `src/app/(dashboard)/layout.tsx` | Layout protegido + Suspense |
| `src/lib/validations/form-schema.ts` | Contrato Builder ↔ Renderer |
| `src/app/page.tsx` | Landing con acceso a login/registro |
| `src/app/api/auth/[...all]/route.ts` | Handler de auth |
| `components.json` | Config de shadcn (Radix) |
| `next.config.ts` | `cacheComponents` + Turbopack + Tailwind |
| `playwright.config.ts` | Config E2E (arranca `npm run dev`) |
| `docs/MASTER_PLAN.md` | Documento maestro condensado |

## 6. Comandos

```bash
npm run dev            # desarrollo
npm run build          # prisma generate + build
npm test               # unitarias
npm run test:e2e       # E2E (Chromium; arranca el dev server)
npm run typecheck
npm run lint
npm run db:generate
npm run db:validate
npm run db:migrate
npm run db:push
npm run db:studio
npx prisma migrate status          # comprobar migraciones aplicadas
npx playwright install chromium   # ya instalado; repetir si cambia de equipo
```

## 7. Estado de Git

El repositorio está inicializado en la rama `main`, con remoto `origin`.
Commits relevantes:

- `073ecce Init Setup`
- `6aa56c4 Fase 0: conectar PostgreSQL (Supabase) y migracion inicial`

Al cerrar la Fase 1 quedan pendientes de commit los cambios del dashboard, los
componentes shadcn nuevos, `playwright.config.ts`, tests y documentación. El
`.env` real no se versiona; solo `.env.example`. `prisma/migrations/` sí debe
versionarse.
