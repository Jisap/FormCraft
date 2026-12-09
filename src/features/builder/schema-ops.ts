import type { FieldOption, FieldType, FormField, FormSchema } from "@/lib/validations/form-schema";
import { createField } from "@/features/builder/registry";

export function addFieldToSchema(
  schema: FormSchema,
  type: FieldType,
  pageId?: string,
): { schema: FormSchema; createdFieldId: string } {
  const pageIndex = pageId
    ? schema.pages.findIndex((page) => page.id === pageId)
    : 0;
  const safeIndex = pageIndex >= 0 ? pageIndex : 0;
  const field = createField(type);
  const pages = schema.pages.map((page, index) =>
    index === safeIndex ? { ...page, fields: [...page.fields, field] } : page,
  );

  return { schema: { ...schema, pages }, createdFieldId: field.id };
}

export function removeFieldFromSchema(
  schema: FormSchema,
  fieldId: string,
): FormSchema {
  return {
    ...schema,
    pages: schema.pages.map((page) => ({
      ...page,
      fields: page.fields.filter((field) => field.id !== fieldId),
    })),
  };
}

export type FieldPatch = {
  label?: string;
  description?: string | undefined;
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
  content?: string;
  defaultValue?: string;
};

function updateField(field: FormField, patch: FieldPatch): FormField {
  const next: FormField = { ...field, settings: { ...field.settings } };

  if (patch.label !== undefined) next.label = patch.label;
  if (patch.description !== undefined) {
    const trimmed = patch.description.trim();
    if (trimmed) next.description = trimmed;
    else delete next.description;
  }
  if (patch.required !== undefined) next.required = patch.required;
  if (patch.placeholder !== undefined) next.settings.placeholder = patch.placeholder;
  if (patch.content !== undefined) next.settings.content = patch.content;
  if (patch.defaultValue !== undefined) next.settings.value = patch.defaultValue;
  if (patch.options !== undefined) next.options = patch.options;

  return next;
}

export function updateFieldInSchema(
  schema: FormSchema,
  fieldId: string,
  patch: FieldPatch,
): FormSchema {
  return {
    ...schema,
    pages: schema.pages.map((page) => ({
      ...page,
      fields: page.fields.map((field) =>
        field.id === fieldId ? updateField(field, patch) : field,
      ),
    })),
  };
}

function nextOptionId(): string {
  return `opt_${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;
}

export function createOption(label = "Nueva opción"): FieldOption {
  const value = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "opcion";
  return { id: nextOptionId(), label, value };
}

export function moveFieldInSchema(
  schema: FormSchema,
  activeId: string,
  overId: string,
  pageId?: string,
): FormSchema {
  if (activeId === overId) return schema;
  const pageIndex = pageId
    ? schema.pages.findIndex((page) => page.id === pageId)
    : schema.pages.findIndex((page) => page.fields.some((field) => field.id === activeId));
  const safeIndex = pageIndex >= 0 ? pageIndex : 0;
  const page = schema.pages[safeIndex];
  if (!page) return schema;

  const oldIndex = page.fields.findIndex((field) => field.id === activeId);
  const newIndex = page.fields.findIndex((field) => field.id === overId);
  if (oldIndex < 0 || newIndex < 0) return schema;

  const nextFields = [...page.fields];
  const [moved] = nextFields.splice(oldIndex, 1);
  if (!moved) return schema;
  nextFields.splice(newIndex, 0, moved);

  const pages = schema.pages.map((current, index) =>
    index === safeIndex ? { ...current, fields: nextFields } : current,
  );
  return { ...schema, pages };
}
