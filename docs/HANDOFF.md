# Memoria de sesión

**Fecha:** 2026-12-10 (cierre de sesión; continuar el 2026-12-11)
**Estado del proyecto:** Fase 2 cerrada; siguiente: Fase 3 (Renderer)
**Directorio:** `D:\React-Utilidades\next16-formcraft`

Este archivo es la memoria de continuidad. Antes de retomar, leer también
`docs/MASTER_PLAN.md` (fuente de verdad) y `docs/ROADMAP.md`.

**Retomar mañana (2026-12-11):** Fase 2 cerrada; empezar la **Fase 3
(Renderer)** por el slice descrito en §4 (crear el renderer interactivo en
`src/features/renderer/`, empezando por los campos básicos).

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
- Estructura modular `src/features/*` creada.
- Docs base creadas en `docs/` y README en español.
- Landing actualizada con enlaces reales a `/login` y `/register`.
- `.env` local creado con secreto aleatorio; `.env.example` versionable.
  `.env*` está ignorado salvo `.env.example`.
- PostgreSQL real (Supabase, vía Supavisor session pooler) conectada y migrada;
  auth email/contraseña probado de extremo a extremo.
- **Fase 1 (cerrada):**
  - `/(auth)/login` y `/(auth)/register` con Better Auth.
  - Layout protegido `(dashboard)` con navegación lateral/móvil y menú de
    usuario (cerrar sesión).
  - `/dashboard` con contadores y actividad reciente.
  - `/forms` con búsqueda y CRUD completo (crear, renombrar, duplicar,
    eliminar) mediante Server Actions.
  - `/settings` con datos de la cuenta.
  - Toasts (sonner) y diálogos de confirmación.
- **Fase 2 (en curso):**
  - Entrada al editor desde `/forms` (acción "Editar" y enlace en el título
    de la tarjeta).
  - Ruta protegida `/(dashboard)/editor/[formId]` que carga el formulario por
    `id` + `ownerId` (`requireSession()`), valida `draftSchema` con Zod y hace
    fallback seguro.
  - Shell del builder de 3 paneles (campos / lienzo / propiedades) en
    `src/features/builder/components/builder-shell.tsx`.
  - Registro centralizado de tipos de campo en
    `src/features/builder/registry.ts` (metadatos, categorías, valores por
    defecto, soporte de opciones/required).
  - Operaciones puras de esquema en `src/features/builder/schema-ops.ts`
    (añadir, eliminar, actualizar, reordenar, crear opción).
  - Panel de propiedades editable (etiqueta, descripción, obligatorio,
    placeholder, opciones, contenido/valor según tipo).
  - Reordenación de campos en el lienzo con dnd-kit
    (`@dnd-kit/core/sortable`).
  - Guardado de borrador con Server Action `saveDraftSchema` (valida con Zod,
    filtra por `ownerId`, revalida rutas) + autosave con debounce y guardado
    manual.
  - **Estado de edición en Zustand** (`src/stores/builder-store.ts`) con un
    store por editor vía `BuilderStoreProvider`
    (`src/stores/builder-store-provider.tsx`); incluye esquema, selección,
    página activa e historial.
  - **Deshacer/rehacer**: historial de 50 pasos, agrupación de ediciones
    rápidas del mismo control (600 ms) y limpieza del futuro al editar.
    Botones en cabecera + atajos `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, `Ctrl/Cmd+Y`
    (ignorados dentro de inputs/textareas).
  - **Fix de login (Better Auth):** `trustedOrigins` acepta variantes
    `localhost`/`127.0.0.1` y, en desarrollo, el origen real del navegador. El
    cliente ya no fija `baseURL` con `NEXT_PUBLIC_APP_URL`, así que funciona
    desde cualquier host/puerto local.
  - **Previsualización real en el lienzo** (`field-preview.tsx`): inputs,
    textarea, desplegable, opciones, encabezado, texto informativo, separador y
    campo oculto, con descripción y estado de selección visible.
  - **Edición de título y descripción** desde la cabecera del editor, con la
    Server Action `updateFormDetails` (sincroniza `Form.draftSchema`).
  - **Soporte multipágina en UI**: pestañas, añadir, renombrar, mover a
    izquierda/derecha y eliminar (mínimo una página). La página activa decide
    qué campos se ven y dónde se añaden.
  - **Drag desde el catálogo al lienzo**, insertando en la posición soltada
    (además del clic para añadir al final).
  - **Control de concurrencia optimista**: `saveDraftSchema` exige el
    `Form.updatedAt` del cliente y solo guarda si coincide. En conflicto se
    muestra aviso + botón "Recargar" y no se reintenta el autosave.
  - **Borrado desde el lienzo**: cada fila tiene un botón de papelera (sin
    seleccionar antes) y el aviso permite deshacer. El panel de propiedades
    conserva su botón "Eliminar campo".
  - Componentes shadcn añadidos: `textarea`, `switch`.
  - Tests unitarios del builder (registro, operaciones de esquema, store,
    preview de campos, metadatos y versión del borrador).

### Comprobaciones que pasan

```
npm run lint       ✅
npm run typecheck  ✅
npm test           ✅ 46/46 (7 archivos)
npm run build      ✅ (2026-12-10)
npx prisma validate ✅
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
- **Auth:** registro, login y sesión probados con curl contra `next dev`.
  Better Auth exige cabecera `Origin` en las peticiones de escritura (si falta
  devuelve 403).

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
    validan con Zod, llaman a `requireSession()` y filtran siempre por
    `ownerId`. Devuelven `ActionResult` en lugar de lanzar errores al cliente.
17. **E2E:** `playwright.config.ts` arranca `npm run dev` y usa Chromium. El
    test crea un usuario temporal y lo elimina en `afterAll` con `pg`. Los
    navegadores de Playwright se instalaron manualmente.
18. **Estado del editor (Fase 2):** vive en Zustand
    (`src/stores/builder-store.ts`) con un store **por editor** creado en un
    contexto de React (`BuilderStoreProvider`). No es un singleton global: el
    shell monta el proveedor con `key={form.id}` para reiniciar esquema e
    historial al cambiar de formulario. La persistencia sigue en
    `saveDraftSchema`.
19. **Autosave del builder:** debounce de 1200 ms + botón manual "Guardar".
    La Server Action valida con `formSchema` y solo actualiza formularios del
    `ownerId` autenticado.
20. **Concurrencia del builder:** se usa `Form.updatedAt` como versión
    optimista. `getFormForEditor` expone `version`; el editor la envía en cada
    guardado y `saveDraftSchema` filtra por `updatedAt`. Si no coincide, el
    servidor responde `conflict` y el cliente pide recargar en lugar de
    sobrescribir. `updateFormDetails` devuelve la nueva versión y el editor la
    adopta para que el autosave posterior siga funcionando.
21. **Historial del builder:** máximo 50 pasos (`past`/`future`). Las ediciones
    consecutivas del mismo control dentro de 600 ms se fusionan en un solo
    paso para que escribir no genere un "deshacer" por tecla. Cualquier cambio
    nuevo limpia `future`. Deshacer/rehacer valida la selección y la limpia si
    el campo ya no existe.
22. **Atajos de teclado:** `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` y `Ctrl/Cmd+Y` se
    ignoran cuando el foco está en `input`, `textarea` o `contenteditable`,
    donde debe actuar el historial nativo del navegador.

---

## 3. Bloqueo actual

**Ninguno.** La Fase 2 está cerrada: el editor permite crear un formulario
desde cero, organizarlo en páginas, guardarlo con autosave y recuperarlo al
recargar.

Notas operativas:

- El proyecto Supabase es gratuito; si se pausa por inactividad, la primera
  conexión puede tardar o fallar hasta reanudarlo desde el panel.
- Para producción/serverless, valorar cambiar `DATABASE_URL` al pooler de
  transacciones (`:6543`) con `?pgbouncer=true&connection_limit=1` y usar una
  `DIRECT_URL` para migraciones. En local no es necesario.
- La contraseña de la base vive solo en `.env` (ignorado por Git). Si se rota,
  actualizar `DATABASE_URL`.

## 4. Siguiente paso (Fase 3)

Empezar la **Fase 3 (Renderer)** según `docs/ROADMAP.md` y
`docs/MASTER_PLAN.md`. La Fase 2 queda cerrada; antes de tocar código nuevo,
leer la documentación local de Next 16 en `node_modules/next/dist/docs/`.

Orden recomendado (slices pequeños):

1. **Renderer de campos básicos** que recorra `FormSchema.pages[].fields[]` y
   pinte controles reales reutilizando el registro centralizado. Empezar por
   `text`, `email`, `number`, `textarea`, `select`, `radio`, `checkbox`.
2. **Validación y mensajes de error** con React Hook Form + Zod, respetando
   `required`, opciones y tipos.
3. **Previsualización del formulario** desde el editor (ruta o diálogo) para
   comprobar el mismo esquema sin publicar.
4. **Tipos especiales** (`heading`, `info`, `divider`, `hidden`, `date`, `time`,
   `tel`, `url`) y responsive.
5. Tests del renderer y actualización de docs.

### Primer slice concreto para 2026-12-11

- Partir de `src/features/renderer/` (vacío hoy). Crear:
  - `field-control.tsx` o `field-renderer.tsx`: conmuta por `field.type` y
    pinta el control real (reutilizar `field-preview.tsx` solo como referencia;
    el renderer sí debe ser interactivo).
  - `form-renderer.tsx`: recibe `FormSchema` y pinta título, descripción y
    páginas/campos en orden.
- Mantener una única fuente de verdad por tipo en
  `src/features/builder/registry.ts` (etiquetas, tipos soportados, opciones).
- Añadir un test de render por tipo con Testing Library (mismo patrón que
  `tests/unit/field-preview.test.tsx`).
- No crear aún la ruta pública `/f/[slug]` ni la persistencia de respuestas:
  eso pertenece a Fase 4.

Reglas a respetar:

- El renderer consume el mismo contrato `FormSchema` que el editor; no duplicar
  el modelo de datos.
- Registro centralizado de tipos de campo; no dispersar condicionales por tipo
  fuera de él.
- No implementar publicación, versiones inmutables ni respuestas todavía.
- Añadir tests de la lógica nueva y actualizar `docs/CHANGELOG.md`.

---

## 5. Mapa rápido de archivos clave

| Archivo | Contenido |
| --- | --- |
| `prisma/schema.prisma` | Modelo de datos completo |
| `prisma/migrations/20261208154419_init` | Migración inicial aplicada |
| `prisma7.config.ts` | Config del CLI de Prisma |
| `src/lib/prisma.ts` | Cliente Prisma singleton con adapter PG |
| `src/lib/auth.ts` | Config de Better Auth (`trustedOrigins`) |
| `src/lib/auth-client.ts` | Cliente de Better Auth (mismo origen) |
| `src/lib/auth-server.ts` | Sesión en servidor (`requireSession`) |
| `src/features/dashboard/actions.ts` | Server Actions del CRUD |
| `src/features/dashboard/lib.ts` | Slug, esquema inicial y utilidades |
| `src/app/(dashboard)/layout.tsx` | Layout protegido + Suspense |
| `src/app/(dashboard)/editor/[formId]/page.tsx` | Ruta del editor (protegida) |
| `src/features/builder/queries.ts` | Carga del formulario para el editor |
| `src/features/builder/actions.ts` | Guardado del borrador (Server Action) |
| `src/features/builder/registry.ts` | Registro centralizado de tipos de campo |
| `src/features/builder/schema-ops.ts` | Operaciones puras sobre el FormSchema |
| `src/features/builder/version.ts` | Parseo de la versión optimista del borrador |
| `src/stores/builder-store.ts` | Store Zustand (esquema, selección, historial) |
| `src/stores/builder-store-provider.tsx` | Proveedor/hook del store por editor |
| `src/features/builder/components/builder-shell.tsx` | Shell cliente (3 paneles + autosave) |
| `src/features/builder/components/field-preview.tsx` | Previsualización de campos en el lienzo |
| `src/features/builder/components/pages-bar.tsx` | Pestañas y acciones de páginas |
| `src/features/builder/components/edit-form-details-dialog.tsx` | Edición de título/descripción |
| `src/features/builder/components/field-properties-panel.tsx` | Panel de propiedades |
| `src/features/builder/components/sortable-field-row.tsx` | Fila sortable del lienzo |
| `src/lib/validations/form-schema.ts` | Contrato Builder → Renderer |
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

El repositorio está inicializado en la rama `main`, con remoto `origin`.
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
- `d2ae103` docs: update handoff and roadmap for phase 2 builder progress
- `d56d017` fix: allow auth writes from loopback/LAN origins in development
- `8b5f5e6` feat: move builder state to a per-editor Zustand store
- `7bc3fd6` feat: add undo and redo to builder
- `da0a99c` feat: preview fields in builder canvas
- `466be0e` feat: edit form title and description from builder
- `02f3ac4` feat: add multi-page support to builder
- `7794aae` feat: drag catalog fields into canvas positions
- `d86ec45` feat: detect draft conflicts with optimistic versioning
- `a0037c3` feat: delete fields directly from canvas rows

Sesión del 2026-12-10 completada: 8 pasos (commits/pushes) más el borrado
directo desde las filas del lienzo. Árbol limpio y `origin/main` al día.

El `.env` real no se versiona; solo `.env.example`. `prisma/migrations/` sí debe
versionarse.
