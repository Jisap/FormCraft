# Memoria de sesión

**Fecha:** 2026-12-08
**Estado del proyecto:** Fase 0 completada (falta conectar base de datos real)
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
  (navegadores de Playwright aún **no** instalados).
- Prisma 7.10.1 con generador `prisma-client`, salida en `src/generated/prisma`
  (ignorada por git) y adaptador `PrismaPg`.
- `prisma/schema.prisma` con: `User`, `Session`, `Account`, `Verification`,
  `Form`, `FormVersion`, `FormResponse`, `FormVisit`, `Media` y `FormStatus`.
- `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/auth-client.ts`,
  `/api/auth/[...all]` con Better Auth (email + contraseña).
- Contrato `FormSchema` Zod en `src/lib/validations/form-schema.ts`
  (15 tipos de campo, reglas condicionales, unicidad de IDs) + 4 tests.
- Estructura de carpetas del documento creada (incluidas rutas vacías que aún
  no generan páginas).
- Docs base creadas en `docs/` y README en español.
- Landing mínima en `src/app/page.tsx` (sin botones que lleven a rutas
  inexistentes).
- `.env` local creado con secreto aleatorio; `.env.example` versionable.
  `.env*` está ignorado salvo `.env.example`.

### Comprobaciones que pasan

```
npm run lint       ✅
npm run typecheck  ✅
npm test           ✅ 4/4
npm run build      ✅
npx prisma validate ✅
```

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

---

## 3. Lo que falta / bloqueo actual

**No hay base de datos conectada.** `.env` apunta a
`postgresql://postgres:postgres@localhost:5432/formcraft`, que probablemente no
existe todavía. Por eso:

- No se ha ejecutado ninguna migración (no hay `prisma/migrations`).
- El registro/login de Better Auth aún no se ha probado de extremo a extremo.
- Fase 0 queda "completada" salvo el criterio de aceptación de auth funcional.

### Para desbloquear

1. Crear una PostgreSQL (local, Docker o gestionada).
2. Actualizar `DATABASE_URL` en `.env`.
3. `npm run db:migrate -- --name init` (o `npm run db:push`).
4. Probar `/api/auth/sign-up/email` y `/api/auth/sign-in/email`, o crear la
   pantalla de login de Fase 1.
5. Marcar en `docs/ROADMAP.md` las dos casillas pendientes de Fase 0.

---

## 4. Siguiente paso recomendado

Antes de la Fase 1, decidir con el usuario:

- **Opción A:** conectar PostgreSQL y cerrar Fase 0 (auth real).
- **Opción B:** empezar Fase 1 (layout del dashboard + CRUD) y conectar la BD
  en paralelo.

Si se empieza Fase 1, respetar:

- Rutas ya definidas: `/(dashboard)/dashboard`, `/(dashboard)/forms`,
  `/(dashboard)/settings`.
- Módulos en `src/features/dashboard`, UI compartida en
  `src/components/layout` y `src/components/shared`.
- No implementar Builder/Renderer/Publicación todavía.
- Server Actions para operaciones internas; validar siempre en servidor.
- Añadir tests de la lógica nueva y actualizar `docs/CHANGELOG.md`.

---

## 5. Mapa rápido de archivos clave

| Archivo | Contenido |
| --- | --- |
| `prisma/schema.prisma` | Modelo de datos completo |
| `prisma7.config.ts` | Config del CLI de Prisma |
| `src/lib/prisma.ts` | Cliente Prisma singleton con adapter PG |
| `src/lib/auth.ts` | Config de Better Auth |
| `src/lib/validations/form-schema.ts` | Contrato Builder ↔ Renderer |
| `src/app/page.tsx` | Landing provisional |
| `src/app/api/auth/[...all]/route.ts` | Handler de auth |
| `components.json` | Config de shadcn (Radix) |
| `next.config.ts` | `cacheComponents` + Turbopack + Tailwind |
| `docs/MASTER_PLAN.md` | Documento maestro condensado |

## 6. Comandos

```bash
npm run dev            # desarrollo
npm run build          # prisma generate + build
npm test               # unitarias
npm run typecheck
npm run lint
npm run db:generate
npm run db:validate
npm run db:migrate
npm run db:push
npm run db:studio
npx playwright install chromium   # antes del primer E2E
```

## 7. Estado de Git

El repositorio **no está inicializado** (el scaffold se creó con `--disable-git`
y no se ha hecho `git init`). Pendiente de decisión del usuario: inicializar
Git y hacer el primer commit.
