# Respuestas

Fase 5: consulta, detalle, filtros y exportación de las respuestas recibidas.
La recepción y persistencia se describen en [PUBLICATION.md](./PUBLICATION.md).

## Principios

- Toda consulta se limita por `ownerId`: un usuario solo ve respuestas de sus
  formularios. El detalle de una respuesta ajena responde 404.
- Las etiquetas, el orden y las columnas se derivan del `schema` de la
  `FormVersion` con la que se envió cada respuesta, nunca del borrador actual.
- Los campos de layout (`heading`, `info`, `divider`) no forman parte de las
  respuestas.

## Rutas

| Ruta | Uso |
| --- | --- |
| `/responses` | Listado paginado con filtros |
| `/responses/[responseId]` | Detalle de una respuesta |
| `/api/forms/[formId]/responses/export` | Descarga CSV (solo propietario) |

Las páginas son Server Components con `instant = false`; la exportación es un
Route Handler dinámico que exige sesión.

## Módulo `src/features/responses`

| Archivo | Responsabilidad |
| --- | --- |
| `lib.ts` | Etiquetas, formato de valores, secciones de detalle y CSV |
| `filters.ts` | Parseo/validación de la URL, rango UTC y filtro Prisma |
| `queries.ts` | Listado, detalle, opciones de filtros y filas de exportación |
| `components/responses-table.tsx` | Tabla del listado |
| `components/responses-filters.tsx` | Selectores de formulario/versión y fechas |
| `components/responses-pagination.tsx` | Navegación entre páginas |
| `components/response-detail.tsx` | Detalle agrupado por página del esquema |

## Filtros y URL

| Parámetro | Valor |
| --- | --- |
| `formId` | ID del formulario |
| `versionId` | ID de la `FormVersion` |
| `from`, `to` | Fechas `YYYY-MM-DD` en UTC, ambas inclusive |
| `page` | Página del listado (20 por página) |

Los valores inválidos se descartan. Si `from` es posterior a `to`, se
intercambian. El rango se traduce a `submittedAt >= from 00:00` y
`submittedAt <= to 23:59:59.999`.

## CSV

- Requiere `formId` y sesión válida; el propietario se comprueba en servidor.
- Cabeceras fijas: `ID`, `Enviado el` (ISO UTC) y `Versión`.
- El resto de columnas es la unión de campos de las versiones exportadas,
  identificadas por `fieldId`. Las etiquetas repetidas se desambiguan con
  `(2)`, `(3)`…
- Cada fila se resuelve contra el esquema de su propia versión.
- Se escapan comas, comillas y saltos de línea. Los valores que empiezan por
  `=`, `+`, `-`, `@` o tabulador se prefijan con `'` para evitar inyección de
  fórmulas en Excel/Sheets.
- La respuesta incluye BOM UTF-8 para una apertura correcta en Excel.

## Acceso y robustez

- `getResponsesForUser`, `getResponseForUser` y `getResponsesForCsv` reciben el
  `userId` de la sesión y filtran por `form.ownerId`.
- Si el JSON de una versión no valida, el detalle muestra los valores originales
  y el CSV genera columnas de respaldo a partir de los IDs de las respuestas.
- Los errores de exportación devuelven `401` sin sesión y `404` si el
  formulario no existe o no pertenece al usuario.

## Pendiente

- Búsqueda por contenido de respuestas.
- Analítica de visitas y conversión (Fase 7).
- Protección anti-spam del formulario público.
