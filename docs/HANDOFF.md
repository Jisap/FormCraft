# Memoria de sesi?n

**Fecha:** 2026-12-09
**Estado del proyecto:** Fase 2 en curso (constructor iniciado)
**Directorio:** `D:\React-Utilidades\next16-formcraft`

Este archivo es la memoria de continuidad. Antes de retomar, leer tambi?n
`docs/MASTER_PLAN.md` (fuente de verdad) y `docs/ROADMAP.md`.

---

## 1. Qu? est? hecho

- Scaffold Next.js **16.5.1** + React 19.3.1 + TypeScript estricto en la ra?z
  (no hay subcarpeta `formcraft/`; el proyecto es el directorio actual).
- Tailwind CSS v4.3.3 (sin `tailwind.config`; tokens en `src/app/globals.css`).
- shadcn/ui inicializado con **base Radix**, preset `radix-nova`
  (`components.json` ? `"style": "radix-nova"`).
- Dependencias de aplicaci?n:
  dnd-kit, Zustand 5, React Hook Form 7, `@hookform/resolvers` 7, Zod 4,
  `better-auth` 1.7, Recharts 3, Lucide, `@prisma/adapter-pg`, `pg`.
- Testing: Vitest 5 + jsdom + Testing Library + `@playwright/test`
  (Chromium instalado; E2E configurado en `playwright.config.ts`).
- Prisma 7.10.1 con generador `prisma-client`, salida en `src/generated/prisma`
  (ignorada por git) y adaptador `PrismaPg`.
- `prisma/schema.prisma` con: `User`, `Session`, `Account`, `Verification`,
  `Form`, `FormVersion`, `FormResponse`, `FormVisit`, `Media` y `FormStatus`.
- `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/auth-client.ts`,
  `/api/auth/[...all]` con Better Auth (email + contrase?a).
- Contrato `FormSchema` Zod en `src/lib/validations/form-schema.ts`
  (15 tipos de campo, reglas condicionales, unicidad de IDs) + 4 tests.
- Estructura modular `src/features/*` creada.
- Docs base creadas en `docs/` y README en espa?ol.
- Landing actualizada con enlaces reales a `/login` y `/register`.
- `.env` local creado con secreto aleatorio; `.env.example` versionable.
  `.env*` est? ignorado salvo `.env.example`.
- PostgreSQL real (Supabase, v?a Supavisor session pooler) conectada y migrada;
  auth email/contrase?a probado de extremo a extremo.
- **Fase 1 (cerrada):**
  - `/(auth)/login` y `/(auth)/register` con Better Auth.
  - Layout protegido `(dashboard)` con navegaci?n lateral/m?vil y men? de
    usuario (cerrar sesi?n).
  - `/dashboard` con contadores y actividad reciente.
  - `/forms` con b?squeda y CRUD completo (crear, renombrar, duplicar,
    eliminar) mediante Server Actions.
  - `/settings` con datos de la cuenta.
  - Toasts (sonner) y di?logos de confirmaci?n.
- **Fase 2 (en curso, avance inicial):**
  - Entrada al editor desde `/forms` (acci?n "Editar" y enlace en el t?tulo de la tarjeta).
  - Ruta protegida `/(dashboard)/editor/[formId]` que carga el formulario por `id` + `ownerId`
    (`requireSession()`), valida `draftSchema` con Zod y hace fallback seguro.
  - Shell del builder de 3 paneles (campos / lienzo / propiedades) en
    `src/features/builder/components/builder-shell.tsx`.
  - Registro centralizado de tipos de campo en `src/features/builder/registry.ts`
    (metadatos, categor?as, valores por defecto, soporte de opciones/required).
  - Operaciones puras de esquema en `src/features/builder/schema-ops.ts`
    (a?adir, eliminar, actualizar, reordenar, crear opci?n).
  - Panel de propiedades editable (etiqueta, descripci?n, obligatorio, placeholder,
    opciones, contenido/valor seg?n tipo).
  - Reordenaci?n de campos en el lienzo con dnd-kit (`@dnd-kit/core/sortable`).
  - Guardado de borrador con Server Action `saveDraftSchema` (valida con Zod,
    filtra por `ownerId`, revalida rutas) + autosave con debounce y guardado manual.
  - Componentes shadcn a?adidos: `textarea`, `switch`.
  - Tests unitarios del builder (registro y operaciones de esquema).

### Comprobaciones que pasan

```
npm run lint       ?
npm run typecheck  ?
npm test           ? 19/19 (3 archivos)
npm run build      ? (?ltima verificaci?n en Fase 1; no re-ejecutado en esta sesi?n)
npx prisma validate ?
```

### Base de datos

- **Proveedor:** Supabase (proyecto `lctpxoudvfbznabqygor`).
- **Conexi?n:** Supavisor **session pooler** en
  `aws-0-eu-west-1.pooler.supabase.com:5432`, usuario
  `postgres.lctpxoudvfbznabqygor`,
  `?uselibpqcompat=true&sslmode=require`.
  - La conexi?n directa (`db.<ref>.supabase.co`) es solo IPv6 y este equipo no
    tiene IPv6, por eso se usa el pooler.
  - El pooler de transacciones (`:6543`) queda para despliegues/serverless; en
    local se usa el de sesi?n (`:5432`) porque soporta migraciones.
- **Migraci?n:** `prisma/migrations/20261208154419_init` aplicada.
- **Auth:** registro, login y sesi?n probados con curl contra `next dev`.
  Better Auth exige cabecera `Origin` en las peticiones de escritura (si falta devuelve 403).

---

## 2. Decisiones t?cnicas (importantes)

1. **Radix, no Base UI.** shadcn v4 instala Base UI por defecto. Se
   reinicializ? con `npx shadcn@latest init -b radix -p nova -f`.
   Usar siempre `npx shadcn@latest add <componente>`; mantendr? Radix.
2. **shadcn v4 usa el paquete `cn`** (`import { cn } from "cn"`) en lugar de
   `clsx` + `tailwind-merge`. No cambiar `src/lib/utils.ts` sin motivo.
3. **Prisma 7 requiere driver adapter.** El cliente se crea en
   `src/lib/prisma.ts` con `PrismaPg` y `DATABASE_URL`.
4. **Config de Prisma:** el archivo generado es `prisma7.config.ts` (as? lo
   nombra Prisma 7.10) y el CLI lo carga autom?ticamente. No renombrarlo a
   `prisma.config.ts` sin verificar.
5. **`@vitejs/plugin-react` v5**, no v6: la v6 exige Babel 8 y choca con la
   cadena de shadcn (Babel 7). No actualizar a v6 sin resolver el conflicto.
6. **ESLint 10** genera warnings de peer deps con `eslint-plugin-import/react`
   (declaran soporte hasta ESLint 9). Funciona; no hacer `audit fix --force`.
7. **Next 16 tiene cambios respecto a versiones anteriores.** Documentaci?n
   local disponible en `node_modules/next/dist/docs/`. Leerla antes de escribir
   c?digo nuevo (p. ej. `cacheComponents`, `partialPrefetching`, tipos
   `LayoutProps`, Route Handlers).
8. **`npm run build` ejecuta `prisma generate` primero.** El cliente generado
   no se versiona.
9. **Vitest config renombrada a `vitest.config.mts`** para evitar el warning de
   CJS/ESM.
10. **Vulnerabilidad conocida:** `npm audit` reporta 1 high en la cadena de
    desarrollo de `prisma` (`effect`, ReDoS en `Schema.TemplateLiteral`). No
    afecta al runtime. Se resolver? al subir Prisma; no aplicar `--force`.
11. **Supabase exige pooler en este equipo.** La conexi?n directa
    `db.<ref>.supabase.co` es solo IPv6 y aqu? no hay IPv6 global; usar
    Supavisor (`aws-0-eu-west-1.pooler.supabase.com:5432`,
    `?sslmode=require`). El puerto `6543` (transaction pooler) no sirve para
    `prisma migrate dev`.
12. **Better Auth CSRF:** las peticiones de escritura sin cabecera `Origin`
    devuelven `403 MISSING_OR_NULL_ORIGIN`. Los clientes del navegador la env?an
    solos; tenerlo en cuenta en pruebas con curl.
13. **`create-db` de Prisma qued? descartado** por una ca?da persistente del
    backend (Cloudflare 1016 en `/regions` y `/create`). Se us? Supabase.
14. **Cache Components + sesi?n:** el layout del dashboard envuelve la lectura
    de sesi?n en `<Suspense>` y las p?ginas que leen sesi?n/BD exportan
    `instant = false`. Sin eso, Next avisa de datos sin cachear durante la
    prerenderizaci?n. No a?adir `use cache` hasta que haga falta.
15. **TLS de Supabase:** usar `?uselibpqcompat=true&sslmode=require`. Con
    `pg` 8.23, `sslmode=require` se trata como `verify-full` y el pooler de
    Supabase falla con "self-signed certificate in certificate chain".
16. **Server Actions del dashboard** (`src/features/dashboard/actions.ts`)
    validan con Zod, llaman a `requireSession()` y filtran siempre por `ownerId`.
    Devuelven `ActionResult` en lugar de lanzar errores al cliente.
17. **E2E:** `playwright.config.ts` arranca `npm run dev` y usa Chromium. El
    test crea un usuario temporal y lo elimina en `afterAll` con `pg`. Los
    navegadores de Playwright se instalaron manualmente.
18. **Estado del editor (Fase 2):** el builder usa estado local de React por ahora
    (no Zustand todav?a). El esquema se carga desde `draftSchema`, se edita en
    cliente y se persiste con `saveDraftSchema`. Antes de a?adir undo/redo o
    features complejas, migrar el estado de edici?n a un store de Zustand en
    `src/stores/` (seg?n el plan maestro).
19. **Autosave del builder:** debounce de ~1200ms + bot?n manual "Guardar".
    La Server Action valida con `formSchema` y solo actualiza formularios del
    `ownerId` autenticado. No hay control de concurrencia por versi?n/timestamp
    todav?a (pendiente).

---

## 3. Bloqueo actual

**Ninguno.** La Fase 2 est? iniciada con un editor funcional b?sico.

Notas operativas:

- El proyecto Supabase es gratuito; si se pausa por inactividad, la primera
  conexi?n puede tardar o fallar hasta reanudarlo desde el panel.
- Para producci?n/serverless, valorar cambiar `DATABASE_URL` al pooler de
  transacciones (`:6543`) con `?pgbouncer=true&connection_limit=1` y usar una
  `DIRECT_URL` para migraciones. En local no es necesario.
- La contrase?a de la base vive solo en `.env` (ignorado por Git). Si se rota,
  actualizar `DATABASE_URL`.

## 4. Siguiente paso (Fase 2)

Continuar la **Fase 2** (constructor / Split Editor) seg?n
`docs/ROADMAP.md` y `docs/MASTER_PLAN.md`.

Orden recomendado (slices peque?os):

1. **Migrar estado del editor a Zustand** (`src/stores/`) manteniendo la UI actual.
2. **Deshacer/rehacer** sobre el store (historial de cambios del esquema).
3. **Mejorar UX del lienzo** (selecci?n m?s clara, estados vac?os, feedback de guardado/errores).
4. **Edici?n de t?tulo/descripcion del formulario** desde el editor (sin romper el CRUD de dashboard).
5. **Soporte multip?gina en UI** (a?adir/renombrar/reordenar p?ginas; hoy solo se edita la primera).
6. **Drag desde cat?logo al lienzo** (adem?s de click para a?adir) y pulido de DnD.
7. **Control de concurrencia b?sico** al guardar (detectar borrador desactualizado).
8. Actualizar docs/changelog al cerrar la fase.

Reglas a respetar:

- El estado de edici?n vive en cliente (Zustand) y no debe confundirse con el
  esquema persistido.
- Registro centralizado de tipos de campo; no dispersar condicionales por tipo.
- No implementar Renderer/Publicaci?n/Respuestas todav?a.
- Guardado con Server Actions, validaci?n Zod en servidor y control de
  concurrencia.
- A?adir tests de la l?gica nueva y actualizar `docs/CHANGELOG.md`.

---

## 5. Mapa r?pido de archivos clave

| Archivo | Contenido |
| --- | --- |
| `prisma/schema.prisma` | Modelo de datos completo |
| `prisma/migrations/20261208154419_init` | Migraci?n inicial aplicada |
| `prisma7.config.ts` | Config del CLI de Prisma |
| `src/lib/prisma.ts` | Cliente Prisma singleton con adapter PG |
| `src/lib/auth.ts` | Config de Better Auth |
| `src/lib/auth-server.ts` | Sesi?n en servidor (`requireSession`) |
| `src/features/dashboard/actions.ts` | Server Actions del CRUD |
| `src/features/dashboard/lib.ts` | Slug, esquema inicial y utilidades |
| `src/app/(dashboard)/layout.tsx` | Layout protegido + Suspense |
| `src/app/(dashboard)/editor/[formId]/page.tsx` | Ruta del editor (protegida) |
| `src/features/builder/queries.ts` | Carga del formulario para el editor |
| `src/features/builder/actions.ts` | Guardado del borrador (Server Action) |
| `src/features/builder/registry.ts` | Registro centralizado de tipos de campo |
| `src/features/builder/schema-ops.ts` | Operaciones puras sobre el FormSchema |
| `src/features/builder/components/builder-shell.tsx` | Shell cliente del editor (3 paneles) |
| `src/features/builder/components/field-properties-panel.tsx` | Panel de propiedades |
| `src/features/builder/components/sortable-field-row.tsx` | Fila sortable del lienzo |
| `src/lib/validations/form-schema.ts` | Contrato Builder ? Renderer |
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
npx playwright install chromium    # ya instalado; repetir si cambia de equipo
```

## 7. Estado de Git

El repositorio est? inicializado en la rama `main`, con remoto `origin`.
Commits relevantes recientes:

- `6aa56c4` Fase 0: conectar PostgreSQL (Supabase) y migracion inicial
- `9e26fd7` feat: fase 1 dashboard y CRUD de formularios
- `981b618` docs: document login flow
- `82f49b9` feat: add editor entry point from forms list
- `182cf46` feat: add protected editor route and builder shell
- `1822be6` feat: add centralized field registry for builder
- `7ffa419` feat: make builder shell interactive with field registry
- `5951fd0` feat: add editable properties panel for builder fields
- `9f16cdc` feat: add drag and drop reordering to builder canvas
- `b294c50` feat: autosave builder draft schema

El `.env` real no se versiona; solo `.env.example`. `prisma/migrations/` s? debe
versionarse.
