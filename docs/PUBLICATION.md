# Publicación

Fase 4: convertir el borrador del builder en una versión inmutable visible al
público en `/f/[slug]`.

## Modelo

- `Form.draftSchema` sigue siendo editable.
- Al publicar se crea una `FormVersion` con `schema` inmutable y número
  incremental por formulario.
- `Form.publishedVersionId` apunta a la versión que se sirve públicamente y
  `Form.status` pasa a `PUBLISHED`.
- Despublicar limpia `publishedVersionId` y vuelve a `DRAFT`; no borra versiones
  ni respuestas.

## Acciones

| Acción | Archivo |
| --- | --- |
| `publishForm` | `src/features/builder/publication-actions.ts` |
| `unpublishForm` | `src/features/builder/publication-actions.ts` |
| Reglas (`hasAnswerableFields`) | `src/features/builder/publication.ts` |

`publishForm` recibe el esquema actual y el `Form.updatedAt` como versión
optimista. En una transacción:

1. Actualiza el borrador si la versión coincide (si no, conflicto).
2. Calcula el siguiente número de versión.
3. Crea la `FormVersion`.
4. Enlaza `publishedVersionId`.

Se exige al menos un campo respondible (se ignoran `heading`, `info`, `divider`
y `hidden`). Los controles están en
`src/features/builder/components/publication-controls.tsx`.

## Ruta pública

`src/app/f/[slug]/page.tsx` es un Server Component con `instant = false`:

- `getPublishedFormBySlug` (`src/features/publication/queries.ts`) busca por
  `slug` + `status = PUBLISHED` + `publishedVersionId` no nulo.
- Valida la versión guardada con `formSchema`; si falla o no existe, `notFound()`.
- La consulta se memoiza con `cache` entre `generateMetadata` y la página.
- Renderiza el mismo `FormRenderer` en modo paginado, a través del componente
  cliente `PublicForm` (`src/app/f/[slug]/public-form.tsx`).
- `not-found.tsx` ofrece un 404 propio con enlace a la portada.

El formulario público no importa el Builder ni Zustand y no expone datos del
propietario.

## Respuestas

`submitFormResponse` (`src/features/publication/actions.ts`) es una Server Action
pública que:

1. Recibe `{ slug, answers }`; el cliente nunca elige la versión.
2. Resuelve el formulario `PUBLISHED` y su `publishedVersion` por `slug`.
3. Valida el esquema guardado con `formSchema` y las respuestas con
   `buildFormResponseSchema` (`src/lib/validations/form-response.ts`).
4. Crea un `FormResponse` con `formId` y `formVersionId` de esa versión.

Ventajas del modelo: cada respuesta queda ligada a la versión exacta que vio la
persona, aunque el formulario se republique después. Se rechazan payloads no
objeto y mayores de 256 KB. Si el server action devuelve error, `PublicForm`
lanza una excepción y el renderer muestra el mensaje sin marcar éxito.

## Pendiente

- Registro de visitas y métricas.
- Rate limiting, honeypot/captcha y cabeceras de seguridad.
- La gestión y exportación de respuestas está en [RESPONSES.md](./RESPONSES.md).
