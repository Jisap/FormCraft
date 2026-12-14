# Renderer

Motor de renderizado de formularios (Fase 3). Recibe un `FormSchema` validado y
genera la interfaz interactiva. Es independiente del Builder y no importa
Zustand.

## Responsabilidades

- Recorrer `schema.pages[].fields[]` y renderizar título, descripción, páginas y
  campos.
- Resolver el control real de cada tipo mediante el registro centralizado.
- Validar la respuesta con React Hook Form + Zod (esquema derivado del
  `FormSchema`).
- Gestionar el envío: si el consumidor pasa `onSubmit`, el renderer espera la
  promesa y muestra el mensaje de éxito solo cuando termina bien.

El renderer no confía en el JSON: la página o el editor validan con
`formSchema.parse` antes de pasarlo.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `src/features/renderer/form-renderer.tsx` | Componente cliente: estructura, RHF, envío y errores |
| `src/features/renderer/field-control.tsx` | Control interactivo por tipo (fuente única de UI de campos) |
| `src/lib/validations/form-response.ts` | Zod de respuestas derivado del esquema |
| `src/lib/validations/condition-engine.ts` | Motor de reglas condicionales (`show`/`hide`) independiente del renderer |

`FormRenderer` reutiliza `FieldControl` para los campos de entrada: no duplica
inputs, selects ni radios. Los campos de elección múltiple (`checkbox`) se
conectan a RHF mediante `Controller` para mantener el array de valores.

## Tipos soportados

`text`, `textarea`, `email`, `number`, `tel`, `url`, `date`, `time`, `select`,
`radio`, `checkbox`, `heading`, `info`, `divider` y `hidden`.

`FIELD_TYPES` es la fuente de verdad. El test
`tests/unit/renderer-field-types.test.tsx` recorre todos los tipos para detectar
desincronizaciones entre el contrato, el registro y el renderer.

## Validación

`buildFormResponseSchema(schema)` genera el esquema Zod de toda la respuesta:

- `required` produce obligatoriedad y mensajes en español.
- `email`, `url` y `number` validan formato.
- `select`/`radio` aceptan solo opciones válidas y `checkbox` devuelve un array.
- Los campos de layout (`heading`, `info`, `divider`) no forman parte de la
  respuesta.
- `hidden` se incluye con su valor configurado.
- Las reglas condicionales de `schema.rules` se evalúan con los valores
  actuales: los campos ocultos no se renderizan, no se validan y no se
  envían al guardar (ver `condition-engine.ts`).

El formulario usa `mode: "onBlur"` y `noValidate`; los errores se muestran con
`role="alert"` y quedan asociados al control con `aria-describedby`.

`onSubmit` puede lanzar un error (por ejemplo, si el servidor rechaza la
respuesta). El renderer lo captura, muestra el mensaje en un `role="alert"` y no
marca el formulario como enviado, de modo que se puede reintentar.

## Accesibilidad

- Cada control tiene `label` asociado (`htmlFor`/`id`); los grupos de
  `radio`/`checkbox` usan un `<p>` con `id` como nombre accesible y se agrupan
  con `role="radiogroup"` / `role="group"` y `aria-labelledby`.
- Los campos obligatorios añaden `required`, `aria-required` y un marcador
  visual `*` más un texto `(obligatorio)` solo para lectores de pantalla.
- Descripción y error se enlazan con `aria-describedby`; el error también marca
  `aria-invalid` en el control o grupo correspondiente.
- El botón de envío refleja el estado con `aria-busy` en el formulario; el
  mensaje de éxito se anuncia con `role="status"` y `aria-live="polite"`.
- Los encabezados (`heading`) respetan el nivel configurado (`h2`/`h3`/`h4`).
- En móvil los campos ocupan todo el ancho y los botones de paginación se
  envuelven; no hay anchos fijos en el formulario.

## Previsualización

`PreviewFormDialog` (builder) monta el mismo `FormRenderer` con el borrador
actual en modo paginado (`paginate`). No persiste respuestas ni publica: el
submit solo muestra el `successMessage` local.

La paginación mantiene todas las páginas montadas (ocultas) para que RHF
registre todos los campos. "Siguiente" valida solo la página actual; el envío
final valida el formulario completo y, si hay errores en otra página, salta a
la primera que los contenga.

## Límites actuales

- La lógica condicional solo controla la visibilidad de campos (Fase 6); no
  afecta al cálculo de estadísticas ni a la publicación de versiones.
- La ruta pública y la persistencia de respuestas llegan en las fases 4–5.
- La navegación multipágina está disponible con `paginate`; sin ella el
  renderer muestra todas las páginas en secuencia.
