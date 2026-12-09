import type { FieldType, FormField, FormSchema } from "@/lib/validations/form-schema";

export type FieldCategory = "text" | "choice" | "date" | "layout";

export type FieldRegistryItem = {
  type: FieldType;
  label: string;
  category: FieldCategory;
  description: string;
  defaultLabel: string;
  defaults: Pick<FormField, "required" | "settings" | "options">;
  supportsOptions: boolean;
  supportsRequired: boolean;
};

export const FIELD_CATEGORY_LABELS: Record<FieldCategory, string> = {
  text: "Texto",
  choice: "Selección",
  date: "Fecha y hora",
  layout: "Contenido",
};

const CATEGORY_ORDER: FieldCategory[] = ["text", "choice", "date", "layout"];

export const FIELD_REGISTRY: readonly FieldRegistryItem[] = [
  {
    type: "text",
    label: "Texto corto",
    category: "text",
    description: "Respuesta breve en una línea.",
    defaultLabel: "Texto corto",
    defaults: { required: false, settings: { placeholder: "" } },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "textarea",
    label: "Texto largo",
    category: "text",
    description: "Respuesta de varias líneas.",
    defaultLabel: "Texto largo",
    defaults: { required: false, settings: { placeholder: "" } },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "email",
    label: "Email",
    category: "text",
    description: "Dirección de correo electrónico.",
    defaultLabel: "Correo electrónico",
    defaults: { required: false, settings: { placeholder: "nombre@ejemplo.com" } },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "number",
    label: "Número",
    category: "text",
    description: "Valor numérico.",
    defaultLabel: "Número",
    defaults: { required: false, settings: {} },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "tel",
    label: "Teléfono",
    category: "text",
    description: "Número de teléfono.",
    defaultLabel: "Teléfono",
    defaults: { required: false, settings: { placeholder: "" } },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "url",
    label: "URL",
    category: "text",
    description: "Dirección web.",
    defaultLabel: "Sitio web",
    defaults: { required: false, settings: { placeholder: "https://" } },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "select",
    label: "Desplegable",
    category: "choice",
    description: "Elige una opción de una lista.",
    defaultLabel: "Desplegable",
    defaults: {
      required: false,
      settings: {},
      options: [
        { id: "opt_1", label: "Opción 1", value: "opcion-1" },
        { id: "opt_2", label: "Opción 2", value: "opcion-2" },
      ],
    },
    supportsOptions: true,
    supportsRequired: true,
  },
  {
    type: "radio",
    label: "Opción única",
    category: "choice",
    description: "Selecciona una sola opción.",
    defaultLabel: "Opción única",
    defaults: {
      required: false,
      settings: {},
      options: [
        { id: "opt_1", label: "Opción 1", value: "opcion-1" },
        { id: "opt_2", label: "Opción 2", value: "opcion-2" },
      ],
    },
    supportsOptions: true,
    supportsRequired: true,
  },
  {
    type: "checkbox",
    label: "Casillas",
    category: "choice",
    description: "Selecciona varias opciones.",
    defaultLabel: "Casillas",
    defaults: {
      required: false,
      settings: {},
      options: [
        { id: "opt_1", label: "Opción 1", value: "opcion-1" },
        { id: "opt_2", label: "Opción 2", value: "opcion-2" },
      ],
    },
    supportsOptions: true,
    supportsRequired: true,
  },
  {
    type: "date",
    label: "Fecha",
    category: "date",
    description: "Selector de fecha.",
    defaultLabel: "Fecha",
    defaults: { required: false, settings: {} },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "time",
    label: "Hora",
    category: "date",
    description: "Selector de hora.",
    defaultLabel: "Hora",
    defaults: { required: false, settings: {} },
    supportsOptions: false,
    supportsRequired: true,
  },
  {
    type: "heading",
    label: "Encabezado",
    category: "layout",
    description: "Título de sección.",
    defaultLabel: "Encabezado",
    defaults: { required: false, settings: { level: "h2" } },
    supportsOptions: false,
    supportsRequired: false,
  },
  {
    type: "info",
    label: "Texto informativo",
    category: "layout",
    description: "Texto de ayuda o instrucciones.",
    defaultLabel: "Texto informativo",
    defaults: { required: false, settings: { content: "" } },
    supportsOptions: false,
    supportsRequired: false,
  },
  {
    type: "divider",
    label: "Separador",
    category: "layout",
    description: "Línea divisoria visual.",
    defaultLabel: "Separador",
    defaults: { required: false, settings: {} },
    supportsOptions: false,
    supportsRequired: false,
  },
  {
    type: "hidden",
    label: "Campo oculto",
    category: "layout",
    description: "Valor oculto no visible para quien responde.",
    defaultLabel: "Campo oculto",
    defaults: { required: false, settings: { value: "" } },
    supportsOptions: false,
    supportsRequired: false,
  },
] as const;

export function getFieldDefinition(type: FieldType): FieldRegistryItem {
  const definition = FIELD_REGISTRY.find((item) => item.type === type);
  if (!definition) {
    throw new Error(`Tipo de campo no registrado: ${type}`);
  }
  return definition;
}

export function getFieldCategories(): Array<{
  category: FieldCategory;
  label: string;
  items: FieldRegistryItem[];
}> {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: FIELD_CATEGORY_LABELS[category],
    items: FIELD_REGISTRY.filter((item) => item.category === category),
  }));
}

function nextId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;
}

export function createField(type: FieldType): FormField {
  const definition = getFieldDefinition(type);
  const field: FormField = {
    id: nextId("field"),
    type,
    label: definition.defaultLabel,
    required: definition.defaults.required,
    settings: { ...definition.defaults.settings },
  };

  if (definition.defaults.options) {
    field.options = definition.defaults.options.map((option, index) => ({
      ...option,
      id: nextId(`opt${index + 1}`),
    }));
  }

  return field;
}

export function countSchemaFields(schema: FormSchema): number {
  return schema.pages.reduce((count, page) => count + page.fields.length, 0);
}
