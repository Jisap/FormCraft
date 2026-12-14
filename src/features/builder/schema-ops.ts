import type {
  ConditionAction,
  ConditionOperator,
  ConditionRule,
  FieldOption,
  FieldType,
  FormField,
  FormPage,
  FormSchema,
} from "@/lib/validations/form-schema";
import { createField } from "@/features/builder/registry";

export function addFieldToSchema(
  schema: FormSchema,
  type: FieldType,
  pageId?: string,
  index?: number,
): { schema: FormSchema; createdFieldId: string; pageId: string } {
  const pageIndex = pageId
    ? schema.pages.findIndex((page) => page.id === pageId)
    : 0;
  const safeIndex = pageIndex >= 0 ? pageIndex : 0;
  const page = schema.pages[safeIndex];
  const field = createField(type);

  if (!page) {
    return { schema, createdFieldId: field.id, pageId: "" };
  }

  const insertAt =
    index === undefined
      ? page.fields.length
      : Math.max(0, Math.min(index, page.fields.length));
  const fields = [
    ...page.fields.slice(0, insertAt),
    field,
    ...page.fields.slice(insertAt),
  ];
  const pages = schema.pages.map((current, currentIndex) =>
    currentIndex === safeIndex ? { ...current, fields } : current,
  );

  return {
    schema: { ...schema, pages },
    createdFieldId: field.id,
    pageId: page.id,
  };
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

function nextPageId(): string {
  return `page_${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;
}

export function addPageToSchema(
  schema: FormSchema,
  title?: string,
): { schema: FormSchema; createdPageId: string } {
  const page: FormPage = {
    id: nextPageId(),
    title: title?.trim() || `Página ${schema.pages.length + 1}`,
    fields: [],
  };

  return {
    schema: { ...schema, pages: [...schema.pages, page] },
    createdPageId: page.id,
  };
}

export function renamePageInSchema(
  schema: FormSchema,
  pageId: string,
  title: string,
): FormSchema {
  const trimmed = title.trim();
  if (!trimmed) return schema;

  return {
    ...schema,
    pages: schema.pages.map((page) =>
      page.id === pageId ? { ...page, title: trimmed } : page,
    ),
  };
}

/** El contrato exige al menos una página; la última no se puede eliminar. */
export function removePageFromSchema(
  schema: FormSchema,
  pageId: string,
): FormSchema {
  if (schema.pages.length <= 1) return schema;
  if (!schema.pages.some((page) => page.id === pageId)) return schema;

  return {
    ...schema,
    pages: schema.pages.filter((page) => page.id !== pageId),
  };
}

export type RulePatch = {
  sourceField?: string;
  operator?: ConditionOperator;
  value?: string | number | boolean | null;
  action?: ConditionAction;
  targetField?: string;
};

export function addRuleToSchema(
  schema: FormSchema,
  rule: Omit<ConditionRule, "id"> & { id?: string },
): { schema: FormSchema; createdRuleId: string } {
  const id = rule.id ?? `rule_${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;
  const next: ConditionRule = { ...rule, id };
  return {
    schema: { ...schema, rules: [...(schema.rules ?? []), next] },
    createdRuleId: id,
  };
}

export function removeRuleFromSchema(schema: FormSchema, ruleId: string): FormSchema {
  return {
    ...schema,
    rules: (schema.rules ?? []).filter((rule) => rule.id !== ruleId),
  };
}

export function updateRuleInSchema(
  schema: FormSchema,
  ruleId: string,
  patch: RulePatch,
): FormSchema {
  return {
    ...schema,
    rules: (schema.rules ?? []).map((rule) =>
      rule.id === ruleId ? { ...rule, ...patch } : rule,
    ),
  };
}

export type PageMoveDirection = "up" | "down";

export function movePageInSchema(
  schema: FormSchema,
  pageId: string,
  direction: PageMoveDirection,
): FormSchema {
  const index = schema.pages.findIndex((page) => page.id === pageId);
  if (index < 0) return schema;

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= schema.pages.length) return schema;

  const pages = [...schema.pages];
  const [moved] = pages.splice(index, 1);
  if (!moved) return schema;
  pages.splice(targetIndex, 0, moved);

  return { ...schema, pages };
}
