# Arquitectura

Monolito modular basado en Next.js 16 (App Router). Cada módulo vive en
`src/features/<modulo>` y expone componentes, hooks, servicios, tipos y
validaciones propios. La aplicación comparte una única base de datos.

## Capas

```
app/            Rutas y composición de páginas (Server Components por defecto)
features/       Lógica de cada módulo (dashboard, builder, renderer, ...)
components/     UI compartida (ui/, layout/, shared/)
lib/            Infraestructura: prisma, auth, validaciones, utilidades
stores/         Estado global de cliente (Zustand)
types/          Tipos transversales
```

## Reglas de dependencia

- `app/` puede importar de `features/`, `components/` y `lib/`.
- `features/*` no debe importar de otras features; si hay código compartido,
  se mueve a `components/shared` o `lib`.
- `lib/` no importa de `features/`.
- `/responses` y `/responses/[responseId]` filtran siempre por `ownerId`; la
  exportación CSV exige sesión y comprueba la propiedad del formulario.
- El **Renderer** no importa el Builder ni Zustand. Solo recibe un esquema
  validado.
- El **Builder** no accede directamente a la base de datos: usa Server Actions
  o servicios del módulo.

## Módulos

| Módulo | Responsabilidad |
| --- | --- |
| `dashboard` | Listado, creación, duplicado y borrado de formularios |
| `builder` | Edición visual, estado del editor, historial |
| `renderer` | Renderizado del esquema (sin estado del editor) |
| `form-engine` | Validación, reglas, multipágina, envío |
| `publishing` | Versiones, URLs públicas, disponibilidad |
| `responses` | Persistencia, consulta, filtros, CSV |
| `analytics` | Visitas, conversión, gráficos |
| `settings` | Preferencias y configuración |
| `auth` | Registro, login, sesión |

## Rutas

| Ruta | Uso |
| --- | --- |
| `/(auth)/login`, `/(auth)/register` | Autenticación |
| `/(dashboard)/dashboard` | Panel principal |
| `/(dashboard)/forms` | Formularios del usuario |
| `/(dashboard)/responses` | Respuestas recibidas (lista y filtros) |
| `/(dashboard)/responses/[responseId]` | Detalle de una respuesta |
| `/(dashboard)/settings` | Ajustes |
| `/editor/[formId]` | Split Editor |
| `/f/[slug]` | Formulario público |
| `/api/auth/[...all]` | Better Auth |
| `/api/forms/[formId]/responses/export` | Exportación CSV del propietario |
| `/api/*` | Endpoints públicos e internos |

## Persistencia

Prisma 7 con el generador `prisma-client` y adaptador `@prisma/adapter-pg`.
El cliente se genera en `src/generated/prisma` (no versionado) y se importa
desde `@/lib/prisma`.

## Decisiones

- shadcn/ui se inicializó con la base **Radix** (`style: radix-nova`).
- Tailwind v4 sin archivo de configuración: tokens en `globals.css`.
- TypeScript estricto (`strict: true`).
- Vitest + jsdom para unitarias y de integración; Playwright para E2E.
- Cache Components de Next 16 activado en `next.config.ts`.
