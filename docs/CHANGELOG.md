# Changelog

## 2026-12-15 — Fase 7: analítica y acabado

- Analítica de visitas: registro de visitas en `FormVisit` con cookie por
  formulario para no contar recargas como usuarios únicos, y conversión =
  respuestas válidas / visitas × 100.
- Dashboard principal: nuevas tarjetas "Visitas" y "Conversión" en el resumen.
- Página de estadísticas por formulario en `/forms/[formId]/stats` con gráfico
  de visitas por día (Recharts) y tarjetas de resumen.
- Componentes reutilizables de analítica: `LineChartVisits` y `StatCard` con
  etiquetas accesibles (`role="img"`, `aria-label`).
- Rate limiting anti-spam por IP en el envío de respuestas del formulario
  público (`submitFormResponse`, 10 intentos por minuto).
- Búsqueda por contenido de respuestas en el listado `/responses` (filtro de
  texto sobre el JSON de respuestas).
- Documentación: actualizados `ROADMAP.md`, `HANDOFF.md`, `CHANGELOG.md` y
  `README.md` marcando la Fase 7 como completa.
- Verificación: lint, typecheck, 190 tests (33 archivos) y build de producción.

## 2026-12-13 — Fase 5: gestión y exportación de respuestas

- Nuevo módulo `src/features/responses` con utilidades de presentación:
  etiquetas y valores derivados del esquema de la versión, resumen para el
  listado, secciones de detalle y generación de CSV.
- Consultas limitadas por `ownerId`: listado paginado (20 por página), detalle
  de una respuesta, opciones de filtros y filas de exportación. Toda respuesta
  conserva su `FormVersion` y su esquema.
- Dashboard de respuestas en `/responses`: tabla con formulario, versión,
  resumen y fecha; paginación y estado vacío. Añadido a la navegación principal.
- Detalle en `/responses/[responseId]`: valores agrupados por página con las
  etiquetas de la versión original; 404 si la respuesta no existe o pertenece a
  otro usuario. Si el esquema no valida, se muestran los valores originales.
- Filtros por formulario, versión y rango de fechas (`from`/`to`, UTC, ambos
  inclusive) con validación de parámetros, intercambio de rango invertido y
  limpieza desde la UI.
- Exportación CSV en
  `/api/forms/[formId]/responses/export`: solo propietario, cabeceras derivadas
  de la versión, unión de columnas entre versiones, BOM UTF-8, escape de
  comas/comillas/saltos y neutralización de fórmulas (`=`, `+`, `-`, `@`).
- Enlaces a respuestas desde el panel y las tarjetas de formulario; botón de
  exportación en el listado y skeleton de carga.
- Documentación: nueva `docs/RESPONSES.md`; actualizados `README.md`,
  `ARCHITECTURE.md`, `PUBLICATION.md`, `ROADMAP.md`, `MASTER_PLAN.md` y
  `HANDOFF.md`.
- Verificación: lint, typecheck, 145 tests (25 archivos) y build de producción
  con la nueva ruta `/responses` y el Route Handler de exportación.

## 2026-12-12 — Fases 3 (cierre) y 4 + inicio de Fase 5

- Renderer: `FormRenderer` reutiliza `FieldControl` para inputs, selects y
  radios (sin duplicar controles) y un test recorre los 15 tipos de
  `FIELD_TYPES`.
- Previsualización paginada: `FormRenderer` acepta `paginate`, valida solo la
  página actual al avanzar y salta a la primera página con errores al enviar.
  El preview del builder la usa por defecto.
- Accesibilidad: grupos con `role`, nombres accesibles, marcadores de
  obligatorio para lectores de pantalla, `aria-describedby` para descripción y
  error, niveles de encabezado configurables, `aria-busy` al enviar y éxito
  anunciado con `role="status"`.
- Fix: los radios de `FieldControl` aplican los props de React Hook Form, por lo
  que la selección ya participa en la validación.
- Publicación: `Form.publishedVersionId` (único, `SetNull`) + migración
  `20261212155000_add_published_version`.
- Server Actions `publishForm` / `unpublishForm`: validan que exista al menos un
  campo respondible, guardan el borrador con versión optimista y crean la
  `FormVersion` inmutable dentro de una transacción.
- UI de publicación en el editor: confirmación, enlace "Ver público" con número
  de versión y despublicación conservando versiones y respuestas.
- Ruta pública `/f/[slug]`: Server Component (`instant = false`) que carga
  `slug` + `PUBLISHED` + `publishedVersion`, valida el esquema, memoiza la
  consulta y renderiza el mismo renderer.
- Persistencia pública: `submitFormResponse` resuelve la versión en servidor,
  valida las respuestas con Zod y crea `FormResponse`; el renderer muestra los
  errores del servidor sin marcar éxito.
- `response-schema.ts` se movió a `src/lib/validations/form-response.ts` para
  compartirlo entre renderer y publicación sin romper la regla de dependencias.
- Documentación: `RENDERER.md`, `BUILDER.md`, `DATABASE.md`, `PUBLICATION.md`,
  `ROADMAP.md`, `MASTER_PLAN.md` y `HANDOFF.md`.
- Verificación: lint, typecheck, 108 tests (18 archivos) y build de producción.

## 2026-12-11 — Fase 3 (inicio): renderer de formularios

- Renderer interactivo en `src/features/renderer/`: `field-control.tsx`
  (controles reales por tipo), `form-renderer.tsx` (recorre
  `FormSchema.pages[].fields[]` y renderiza título, descripción, páginas y
  campos) y `response-schema.ts` (genera validación Zod de respuestas desde el
  esquema).
- Tipos soportados en el renderer: `text`, `textarea`, `email`, `number`, `tel`,
  `url`, `date`, `time`, `select`, `radio`, `checkbox`, `heading`, `info`,
  `divider`, `hidden`.
- Validación de envío con React Hook Form + Zod (`@hookform/resolvers`):
  required, formato email/URL/número y opciones válidas; mensajes de error
  accesibles.
- Vista previa interactiva desde el editor (`PreviewFormDialog`): renderiza el
  borrador actual con el mismo renderer (sin persistir respuestas).
- Tests unitarios del renderer (controles básicos/selección, estructura,
  validación de esquema, interacción y preview); suite total: 81 tests.

## 2026-12-10 — Fase 2: estado en Zustand, deshacer/rehacer y fix de login

- Estado de edición del builder migrado a Zustand
  (`src/stores/builder-store.ts`), con un store por editor creado mediante
  `BuilderStoreProvider` y reiniciado al cambiar de formulario.
- Historial de deshacer/rehacer (50 pasos) con agrupación de ediciones rápidas
  del mismo control y limpieza del futuro al introducir un cambio nuevo.
- Botones de deshacer/rehacer en la cabecera del editor y atajos
  `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` y `Ctrl/Cmd+Y`.
- La selección de campo y la página activa forman parte del store; eliminar o
  deshacer un campo inexistente limpia la selección.
- El lienzo muestra una previsualización real de cada campo (inputs, textarea,
  desplegable, opciones, encabezado, texto informativo, separador y oculto),
  con descripción y estado de selección más visible.
- Edición de título y descripción del formulario desde la cabecera del editor,
  con Server Action `updateFormDetails` que mantiene sincronizado
  `Form.draftSchema` y revalida las rutas del dashboard.
- Soporte multipágina en la UI: barra de pestañas, añadir, renombrar,
  reordenar (izquierda/derecha) y eliminar páginas (la última no se puede
  borrar). La página activa determina el lienzo y el destino de los campos
  nuevos; undo/redo valida también la página activa.
- Arrastrar campos desde el catálogo al lienzo: soltar sobre una fila inserta
  antes de esa fila y soltar sobre el lienzo vacío añade al final. El clic
  sigue funcionando para añadir al final de la página activa.
- Control de concurrencia optimista al guardar: el editor envía el
  `Form.updatedAt` cargado y la Server Action solo actualiza si coincide. Ante
  un conflicto (otra pestaña, el dashboard u otro dispositivo) se muestra el
  aviso y un botón "Recargar"; el autosave no reintenta en bucle. El diálogo de
  título/descripción devuelve la nueva versión para no bloquear el autosave.
- Cada fila del lienzo incluye un botón de papelera para eliminar el campo sin
  pasar por el panel de propiedades. El aviso posterior permite deshacerlo con
  la acción "Deshacer".
- Tests unitarios del store, del preview de campos, de las operaciones de
  página, de la sincronización de metadatos, de la versión del borrador y de la
  fila del lienzo (26 nuevos); suite total: 46 tests.
- Fix de Better Auth: `trustedOrigins` acepta las variantes
  `localhost`/`127.0.0.1` y, en desarrollo, el origen real del navegador. El
  cliente de auth ya no usa `NEXT_PUBLIC_APP_URL` como `baseURL`, por lo que el
  login funciona desde cualquier host/puerto local.
- Documentación: `docs/BUILDER.md` con arquitectura y reglas, roadmap y
  handoff actualizados.

## 2026-12-09 — Fase 2 (inicio): constructor/editor

- Acceso al editor desde `/forms` (acción "Editar" y enlace en el título).
- Ruta protegida `/(dashboard)/editor/[formId]` con carga por `id` + `ownerId`.
- Shell inicial del builder (Split Editor de 3 paneles: campos, lienzo,
  propiedades).
- Registro centralizado de tipos de campo (`src/features/builder/registry.ts`).
- Operaciones puras sobre `FormSchema` (añadir, eliminar, actualizar, reordenar).
- Panel de propiedades editable según tipo de campo.
- Reordenación de campos con drag & drop (dnd-kit).
- Guardado de borrador con Server Action validada con Zod + autosave (debounce)
  y guardado manual.
- Componentes shadcn añadidos: `textarea`, `switch`.
- Tests unitarios del builder (registro y operaciones de esquema); suite total:
  19 tests.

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
