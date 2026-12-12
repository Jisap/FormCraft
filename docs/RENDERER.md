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
| `src/features/renderer/response-schema.ts` | Zod de respuestas derivado del esquema |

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

El formulario usa `mode: "onBlur"` y `noValidate`; los errores se muestran con
`role="alert"` y quedan asociados al control con `aria-describedby`.

## Previsualización

`PreviewFormDialog` (builder) monta el mismo `FormRenderer` con el borrador
actual. No persiste respuestas ni publica: el submit solo muestra el
`successMessage` local.

## Límites actuales

- Sin lógica condicional (Fase 6).
- Sin ruta pública ni persistencia de respuestas todavía (Fases 4–5).
- La navegación multipágina del renderer muestra todas las páginas en
  secuencia.
