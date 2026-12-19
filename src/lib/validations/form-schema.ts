import { z } from "zod";

/**
 * Contrato JSON compartido entre Builder y Renderer.
 * Cualquier cambio incompatible debe subir `schemaVersion`
 * y documentarse en docs/FORM_SCHEMA.md.
 */

export const FORM_SCHEMA_VERSION = 1 as const;

export const FIELD_TYPES = [
  // Texto
  "text",
  "textarea",
  "email",
  "number",
  "tel",
  "url",
  // Selección
  "select",
  "radio",
  "checkbox",
  // Fecha y hora
  "date",
  "time",
  // Elementos adicionales
  "info",
  "divider",
  "heading",
  "hidden",
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

export const CONDITION_OPERATORS = [
  "equals",
  "not_equals",
  "contains",
  "not_contains",
  "greater_than",
  "less_than",
  "is_empty",
  "is_not_empty",
] as const;

export type ConditionOperator = (typeof CONDITION_OPERATORS)[number];

export const CONDITION_ACTIONS = ["show", "hide"] as const;

export type ConditionAction = (typeof CONDITION_ACTIONS)[number];

export const fieldOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  value: z.string(),
});

export const formFieldSchema = z.object({
  id: z.string().min(1),
  type: z.enum(FIELD_TYPES),
  label: z.string().min(1),
  description: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(fieldOptionSchema).optional(),
  settings: z.record(z.string(), z.unknown()).default({}),
});

export const formPageSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  fields: z.array(formFieldSchema),
});

export const conditionRuleSchema = z.object({
  id: z.string().min(1),
  sourceField: z.string().min(1),
  operator: z.enum(CONDITION_OPERATORS),
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional(),
  action: z.enum(CONDITION_ACTIONS),
  targetField: z.string().min(1),
});

export const formSettingsSchema = z.object({
  submitLabel: z.string().min(1).default("Enviar"),
  successMessage: z.string().min(1).default("Respuesta recibida"),
  redirectUrl: z.string().url().optional().or(z.literal("")),
});

export const formSchema = z
  .object({
    schemaVersion: z.literal(FORM_SCHEMA_VERSION),
    title: z.string().min(1),
    description: z.string().optional(),
    settings: formSettingsSchema.default({
      submitLabel: "Enviar",
      successMessage: "Respuesta recibida",
    }),
    pages: z.array(formPageSchema).min(1),
    rules: z.array(conditionRuleSchema).default([]),
  })
  .superRefine((schema, ctx) => {
    const pageIds = new Set<string>();
    const fieldIds = new Set<string>();

    for (const page of schema.pages) {
      if (pageIds.has(page.id)) {
        ctx.addIssue({
          code: "custom",
          message: `ID de página duplicado: ${page.id}`,
          path: ["pages"],
        });
      }
      pageIds.add(page.id);

      for (const field of page.fields) {
        if (fieldIds.has(field.id)) {
          ctx.addIssue({
            code: "custom",
            message: `ID de campo duplicado: ${field.id}`,
            path: ["pages"],
          });
        }
        fieldIds.add(field.id);
      }
    }
  });

export type FormSchema = z.infer<typeof formSchema>;
export type FormPage = z.infer<typeof formPageSchema>;
export type FormField = z.infer<typeof formFieldSchema>;
export type FieldOption = z.infer<typeof fieldOptionSchema>;
export type ConditionRule = z.infer<typeof conditionRuleSchema>;
export type FormSettings = z.infer<typeof formSettingsSchema>;
