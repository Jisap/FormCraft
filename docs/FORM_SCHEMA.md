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

Las reglas se evalúan en un motor independiente y determinista
(`src/lib/validations/condition-engine.ts`):

- Un campo empieza visible salvo que sea objetivo de al menos una regla.
- Una regla `hide` cuya condición se cumple oculta su objetivo.
- Una regla `show` cuya condición se cumple muestra su objetivo; si ambas
  coinciden para el mismo campo, `show` gana a `hide`.
- Un campo objetivo solo de reglas `show` permanece oculto hasta que alguna
  condición se cumple.
- `is_empty` y `is_not_empty` no requieren `value`.

Los campos ocultos no se renderizan, no se validan y no se envían al guardar:
no generan respuestas ni conservan valores.
