import type { FormSchema } from "@/lib/validations/form-schema";

/**
 * Tipos que no reciben una respuesta del usuario. Un formulario necesita al
 * menos un campo respondible para poder publicarse.
 */
const NON_ANSWERABLE_TYPES = new Set([
  "heading",
  "info",
  "divider",
  "hidden",
]);

export function countAnswerableFields(schema: FormSchema): number {
  let count = 0;
  for (const page of schema.pages) {
    for (const field of page.fields) {
      if (!NON_ANSWERABLE_TYPES.has(field.type)) {
        count += 1;
      }
    }
  }
  return count;
}

export function hasAnswerableFields(schema: FormSchema): boolean {
  return countAnswerableFields(schema) > 0;
}
