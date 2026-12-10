import { describe, expect, it } from "vitest";

import { formSchema } from "@/lib/validations/form-schema";
import { createField, getFieldCategories, getFieldDefinition } from "@/features/builder/registry";
import {
  addFieldToSchema,
  addPageToSchema,
  createOption,
  moveFieldInSchema,
  movePageInSchema,
  removeFieldFromSchema,
  removePageFromSchema,
  renamePageInSchema,
  updateFieldInSchema,
} from "@/features/builder/schema-ops";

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

  it("actualiza propiedades del campo", () => {
    const { schema, createdFieldId } = addFieldToSchema(baseSchema, "text");
    const next = updateFieldInSchema(schema, createdFieldId, {
      label: "Nombre completo",
      required: true,
      placeholder: "Tu nombre",
      description: "Como figura en el DNI",
    });

    const field = next.pages[0]?.fields[0];
    expect(field?.label).toBe("Nombre completo");
    expect(field?.required).toBe(true);
    expect(field?.settings.placeholder).toBe("Tu nombre");
    expect(field?.description).toBe("Como figura en el DNI");
    expect(formSchema.safeParse(next).success).toBe(true);
  });

  it("actualiza opciones de un campo de selección", () => {
    const { schema, createdFieldId } = addFieldToSchema(baseSchema, "select");
    const option = createOption("Rojo");
    const next = updateFieldInSchema(schema, createdFieldId, { options: [option] });

    const field = next.pages[0]?.fields[0];
    expect(field?.options).toHaveLength(1);
    expect(field?.options?.[0]?.label).toBe("Rojo");
    expect(formSchema.safeParse(next).success).toBe(true);
  });

  it("reordena campos dentro de una página", () => {
    const a = addFieldToSchema(baseSchema, "text");
    const b = addFieldToSchema(a.schema, "email");
    const first = a.createdFieldId;
    const second = b.createdFieldId;

    const moved = moveFieldInSchema(b.schema, second, first);
    expect(moved.pages[0]?.fields.map((field) => field.id)).toEqual([second, first]);
    expect(formSchema.safeParse(moved).success).toBe(true);
  });

  it("inserta un campo en el índice indicado", () => {
    const a = addFieldToSchema(baseSchema, "text", "page_1");
    const b = addFieldToSchema(a.schema, "email", "page_1");
    const inserted = addFieldToSchema(b.schema, "number", "page_1", 1);

    expect(inserted.schema.pages[0]?.fields.map((field) => field.type)).toEqual([
      "text",
      "number",
      "email",
    ]);
    expect(inserted.pageId).toBe("page_1");
  });
});

describe("builder page ops", () => {
  it("añade, renombra, reordena y elimina páginas", () => {
    const added = addPageToSchema(baseSchema);
    expect(added.schema.pages).toHaveLength(2);
    expect(formSchema.safeParse(added.schema).success).toBe(true);

    const renamed = renamePageInSchema(
      added.schema,
      added.createdPageId,
      "  Datos personales  ",
    );
    expect(renamed.pages[1]?.title).toBe("Datos personales");

    const moved = movePageInSchema(renamed, added.createdPageId, "up");
    expect(moved.pages[0]?.id).toBe(added.createdPageId);

    const removed = removePageFromSchema(moved, added.createdPageId);
    expect(removed.pages).toHaveLength(1);
    expect(removed.pages[0]?.id).toBe("page_1");
  });

  it("no elimina la última página ni aplica títulos vacíos", () => {
    expect(removePageFromSchema(baseSchema, "page_1")).toBe(baseSchema);
    expect(renamePageInSchema(baseSchema, "page_1", "   ")).toBe(baseSchema);
    expect(movePageInSchema(baseSchema, "page_1", "down")).toBe(baseSchema);
  });
});
