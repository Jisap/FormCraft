import { describe, expect, it } from "vitest";

import { createField } from "@/features/builder/registry";
import {
  countAnswerableFields,
  hasAnswerableFields,
} from "@/features/builder/publication";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(fieldTypes: Parameters<typeof createField>[0][]): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Publicacion",
    settings: { submitLabel: "Enviar", successMessage: "Ok" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: fieldTypes.map((type, index) => ({
          ...createField(type),
          id: `field-${index}`,
          label: `Campo ${index}`,
        })),
      },
    ],
    rules: [],
  });
}

describe("publication", () => {
  it("cuenta solo campos que reciben respuesta", () => {
    const schema = makeSchema(["heading", "text", "info", "email", "divider", "hidden"]);
    expect(countAnswerableFields(schema)).toBe(2);
    expect(hasAnswerableFields(schema)).toBe(true);
  });

  it("no considera publicable un formulario solo de layout", () => {
    const schema = makeSchema(["heading", "info", "divider", "hidden"]);
    expect(countAnswerableFields(schema)).toBe(0);
    expect(hasAnswerableFields(schema)).toBe(false);
  });
});
