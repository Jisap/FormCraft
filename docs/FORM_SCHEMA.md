# Form Schema

Contrato JSON entre Builder y Renderer. Implementación y validación:
`src/lib/validations/form-schema.ts`.

## Estructura

```json
{
  "schemaVersion": 1,
  "title": "Formulario de contacto",
  "description": "Envíanos tu consulta",
  "settings": {
    "submitLabel": "Enviar",
    "successMessage": "Respuesta recibida"
  },
  "pages": [
    {
      "id": "page_1",
      "title": "Datos personales",
      "fields": [
        {
          "id": "field_name",
          "type": "text",
          "label": "Nombre",
          "required": true,
          "settings": { "placeholder": "Tu nombre" }
        }
      ]
    }
  ],
  "rules": []
}
```

## Reglas fundamentales

- `schemaVersion` es obligatorio y literal (`1`).
- IDs estables, independientes de la posición. La validación rechaza IDs
  duplicados de páginas y campos.
- Cada página tiene al menos un título; el formulario, al menos una página.
- `settings` y `rules` tienen valores por defecto.
- El Renderer debe validar con `formSchema.parse` antes de renderizar.
- Un cambio incompatible sube `schemaVersion` y requiere migración.

## Tipos de campo iniciales

`text`, `textarea`, `email`, `number`, `tel`, `url`, `select`, `radio`,
`checkbox`, `date`, `time`, `info`, `divider`, `heading`, `hidden`.

## Reglas condicionales

```json
{
  "id": "rule_1",
  "sourceField": "field_reason",
  "operator": "equals",
  "value": "Otro",
  "action": "show",
  "targetField": "field_details"
}
```

Operadores: `equals`, `not_equals`, `contains`, `not_contains`,
`greater_than`, `less_than`, `is_empty`, `is_not_empty`.
Acciones: `show`, `hide`.

Las reglas se evalúan en un motor independiente y determinista. Los campos
ocultos no generan respuestas ni conservan valores.
