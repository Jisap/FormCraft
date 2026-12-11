# Changelog

## 2026-12-11 - Fase 3 (inicio): renderer de formularios

- Renderer interactivo en `src/features/renderer/`: `field-control.tsx` (controles reales por tipo), `form-renderer.tsx` (recorre `FormSchema.pages[].fields[]` y renderiza titulo, descripcion, paginas y campos) y `response-schema.ts` (genera validacion Zod de respuestas desde el esquema).
- Tipos soportados en el renderer: `text`, `textarea`, `email`, `number`, `tel`, `url`, `date`, `time`, `select`, `radio`, `checkbox`, `heading`, `info`, `divider`, `hidden`.
- Validacion de envio con React Hook Form + Zod (`@hookform/resolvers`): required, formato email/URL/numero y opciones validas; mensajes de error accesibles.
- Vista previa interactiva desde el editor (`PreviewFormDialog`): renderiza el borrador actual con el mismo renderer (sin persistir respuestas).
- Tests unitarios del renderer (controles basicos/seleccion, estructura, validacion de esquema, interaccion y preview); suite total: 81 tests.
## 2026-12-10 â€” Fase 2: estado en Zustand, deshacer/rehacer y fix de login

- Estado de ediciÃ³n del builder migrado a Zustand
  (`src/stores/builder-store.ts`), con un store por editor creado mediante
  `BuilderStoreProvider` y reiniciado al cambiar de formulario.
- Historial de deshacer/rehacer (50 pasos) con agrupaciÃ³n de ediciones rÃ¡pidas
  del mismo control y limpieza del futuro al introducir un cambio nuevo.
- Botones de deshacer/rehacer en la cabecera del editor y atajos
  `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` y `Ctrl/Cmd+Y`.
- La selecciÃ³n de campo y la pÃ¡gina activa forman parte del store; eliminar o
  deshacer un campo inexistente limpia la selecciÃ³n.
- El lienzo muestra una previsualizaciÃ³n real de cada campo (inputs, textarea,
  desplegable, opciones, encabezado, texto informativo, separador y oculto),
  con descripciÃ³n y estado de selecciÃ³n mÃ¡s visible.
- EdiciÃ³n de tÃ­tulo y descripciÃ³n del formulario desde la cabecera del editor,
  con Server Action `updateFormDetails` que mantiene sincronizado
  `Form.draftSchema` y revalida las rutas del dashboard.
- Soporte multipÃ¡gina en la UI: barra de pestaÃ±as, aÃ±adir, renombrar,
  reordenar (izquierda/derecha) y eliminar pÃ¡ginas (la Ãºltima no se puede
  borrar). La pÃ¡gina activa determina el lienzo y el destino de los campos
  nuevos; undo/redo valida tambiÃ©n la pÃ¡gina activa.
- Arrastrar campos desde el catÃ¡logo al lienzo: soltar sobre una fila inserta
  antes de esa fila y soltar sobre el lienzo vacÃ­o aÃ±ade al final. El clic
  sigue funcionando para aÃ±adir al final de la pÃ¡gina activa.
- Control de concurrencia optimista al guardar: el editor envÃ­a el
  `Form.updatedAt` cargado y la Server Action solo actualiza si coincide. Ante
  un conflicto (otra pestaÃ±a, el dashboard u otro dispositivo) se muestra el
  aviso y un botÃ³n "Recargar"; el autosave no reintenta en bucle. El diÃ¡logo de
  tÃ­tulo/descripciÃ³n devuelve la nueva versiÃ³n para no bloquear el autosave.
- Cada fila del lienzo incluye un botÃ³n de papelera para eliminar el campo sin
  pasar por el panel de propiedades. El aviso posterior permite deshacerlo con
  la acciÃ³n "Deshacer".
- Tests unitarios del store, del preview de campos, de las operaciones de
  pÃ¡gina, de la sincronizaciÃ³n de metadatos, de la versiÃ³n del borrador y de la
  fila del lienzo (26 nuevos); suite total: 46 tests.
- Fix de Better Auth: `trustedOrigins` acepta las variantes
  `localhost`/`127.0.0.1` y, en desarrollo, el origen real del navegador. El
  cliente de auth ya no usa `NEXT_PUBLIC_APP_URL` como `baseURL`, por lo que el
  login funciona desde cualquier host/puerto local.
- DocumentaciÃ³n: `docs/BUILDER.md` con arquitectura y reglas, roadmap y
  handoff actualizados.

## 2026-12-09 â€” Fase 2 (inicio): constructor/editor

- Acceso al editor desde `/forms` (acciÃ³n "Editar" y enlace en el tÃ­tulo).
- Ruta protegida `/(dashboard)/editor/[formId]` con carga por `id` + `ownerId`.
- Shell inicial del builder (Split Editor de 3 paneles: campos, lienzo, propiedades).
- Registro centralizado de tipos de campo (`src/features/builder/registry.ts`).
- Operaciones puras sobre `FormSchema` (aÃ±adir, eliminar, actualizar, reordenar).
- Panel de propiedades editable segÃºn tipo de campo.
- ReordenaciÃ³n de campos con drag & drop (dnd-kit).
- Guardado de borrador con Server Action validada con Zod + autosave (debounce) y guardado manual.
- Componentes shadcn aÃ±adidos: `textarea`, `switch`.
- Tests unitarios del builder (registro y operaciones de esquema); suite total: 19 tests.

## 2026-12-08 â€” Fase 1: Dashboard y CRUD

- Rutas de autenticaciÃ³n `/(auth)/login` y `/(auth)/register` con Better Auth.
- Layout protegido del dashboard con navegaciÃ³n lateral, versiÃ³n mÃ³vil y menÃº
  de usuario con cierre de sesiÃ³n.
- PÃ¡ginas `/(dashboard)/dashboard`, `/forms` y `/settings`.
- Panel con contadores (formularios, publicados, borradores, respuestas) y
  actividad reciente.
- CRUD de formularios con Server Actions: crear, renombrar, duplicar y eliminar
  (con validaciÃ³n Zod y comprobaciÃ³n de propiedad).
- Listado con bÃºsqueda por tÃ­tulo o slug, estados y acciones por tarjeta.
- Componentes shadcn aÃ±adidos: input, label, card, dialog, alert-dialog,
  dropdown-menu, sonner, badge, separator y skeleton.
- Pruebas unitarias de utilidades (slug, tÃ­tulo duplicado, esquema inicial).
- E2E de Playwright del flujo completo + configuraciÃ³n `playwright.config.ts`.
- `DATABASE_URL` ajustada a `uselibpqcompat=true&sslmode=require` para el
  pooler de Supabase tras el certificado autofirmado de la cadena TLS.

## 2026-12-08 â€” Fase 0 cerrada (base de datos real)

- Base de datos Prisma Postgres/Supabase conectada mediante Supavisor
  (session pooler, `eu-west-1`) con `sslmode=require`.
- MigraciÃ³n inicial `20261208154419_init` creada y aplicada.
- Registro y login de Better Auth verificados de extremo a extremo contra la
  base real (`/api/auth/sign-up/email`, `/api/auth/sign-in/email`,
  `/api/auth/get-session`).
- Usuario de prueba eliminado tras la verificaciÃ³n.
- DocumentaciÃ³n de conexiÃ³n actualizada (`docs/DATABASE.md`, `docs/HANDOFF.md`,
  `.env.example`).

## 2026-12-08 â€” Fase 0

- Proyecto Next.js 16.5.1 + React 19.3.1 + TypeScript estricto.
- Tailwind CSS v4 y shadcn/ui con base Radix (`radix-nova`).
- Dependencias: dnd-kit, Zustand, React Hook Form, Zod, Recharts, Lucide.
- Prisma 7 con generador `prisma-client` y adaptador `@prisma/adapter-pg`.
- Esquema inicial: User, Session, Account, Verification, Form, FormVersion,
  FormResponse, FormVisit, Media.
- Better Auth configurado con email/contraseÃ±a y handler en `/api/auth`.
- Contrato `FormSchema` con Zod y pruebas unitarias.
- Vitest, Testing Library y Playwright instalados.
- Estructura modular y documentaciÃ³n base.

