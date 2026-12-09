import { describe, expect, it } from "vitest";

import { formSchema } from "@/lib/validations/form-schema";
import { createField, getFieldCategories, getFieldDefinition } from "@/features/builder/registry";
import { addFieldToSchema, removeFieldFromSchema } from "@/features/builder/schema-ops";

const baseSchema = formSchema.parse({
  schemaVersion: 1,
  title: "Prueba",
  pages: [{ id: "page_1", title: "Página 1", fields: [] }],
});

describe("builder registry", () => {
  it("expone categorías y definiciones para cada tipo", () => {
    const categories = getFieldCategories();
    expect(categories.length).toBeGreaterThan(0);
    expect(getFieldDefinition("email").label).toBe("Email");
  });

  it("crea campos con valores por defecto", () => {
    const field = createField("select");
    expect(field.type).toBe("select");
    expect(field.label).toBe("Desplegable");
    expect(field.options?.length).toBe(2);
  });
});

describe("builder schema ops", () => {
  it("añade un campo y mantiene el esquema válido", () => {
    const { schema, createdFieldId } = addFieldToSchema(baseSchema, "text");
    expect(schema.pages[0]?.fields).toHaveLength(1);
    expect(schema.pages[0]?.fields[0]?.id).toBe(createdFieldId);
    expect(formSchema.safeParse(schema).success).toBe(true);
  });

  it("elimina un campo por id", () => {
    const { schema, createdFieldId } = addFieldToSchema(baseSchema, "email");
    const next = removeFieldFromSchema(schema, createdFieldId);
    expect(next.pages[0]?.fields).toHaveLength(0);
  });
});
