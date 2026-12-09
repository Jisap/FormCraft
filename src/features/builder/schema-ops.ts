import type { FieldType, FormSchema } from "@/lib/validations/form-schema";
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
