import { describe, expect, it } from "vitest";

import { createField } from "@/features/builder/registry";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";
import { buildFormResponseSchema, buildPageResponseSchema } from "@/features/renderer/response-schema";

function makeSchema(fields: ReturnType<typeof createField>[]): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Test",
    settings: { submitLabel: "Enviar", successMessage: "Ok" },
    pages: [{ id: "p1", title: "P1", fields }],
    rules: [],
  });
}

describe("buildFormResponseSchema", () => {
  it("acepta valores validos para campos de texto requeridos", () => {
    const schema = makeSchema([{ ...createField("text"), id: "name", label: "Nombre", required: true }]);
    const zod = buildFormResponseSchema(schema);
    expect(zod.safeParse({ name: "Ana" }).success).toBe(true);
    expect(zod.safeParse({ name: "" }).success).toBe(false);
  });

  it("permite vacio cuando el campo no es requerido", () => {
    const schema = makeSchema([{ ...createField("text"), id: "name", label: "Nombre", required: false }]);
    const zod = buildFormResponseSchema(schema);
    expect(zod.safeParse({ name: "" }).success).toBe(true);
    expect(zod.safeParse({}).success).toBe(true);
  });

  it("valida email requerido y formato", () => {
    const schema = makeSchema([{ ...createField("email"), id: "email", label: "Email", required: true }]);
    const zod = buildFormResponseSchema(schema);
    expect(zod.safeParse({ email: "a@b.com" }).success).toBe(true);
    expect(zod.safeParse({ email: "nope" }).success).toBe(false);
    expect(zod.safeParse({ email: "" }).success).toBe(false);
  });

  it("permite email opcional vacio pero rechaza formato invalido", () => {
    const schema = makeSchema([{ ...createField("email"), id: "email", label: "Email", required: false }]);
    const zod = buildFormResponseSchema(schema);
    expect(zod.safeParse({ email: "" }).success).toBe(true);
    expect(zod.safeParse({}).success).toBe(true);
    expect(zod.safeParse({ email: "nope" }).success).toBe(false);
  });

  it("valida numero", () => {
    const schema = makeSchema([{ ...createField("number"), id: "n", label: "N", required: true }]);
    const zod = buildFormResponseSchema(schema);
    expect(zod.safeParse({ n: "42" }).success).toBe(true);
    expect(zod.safeParse({ n: "abc" }).success).toBe(false);
  });

  it("valida select requerido contra opciones", () => {
    const field = { ...createField("select"), id: "s", label: "S", required: true };
    const schema = makeSchema([field]);
    const zod = buildFormResponseSchema(schema);
    const validValue = field.options![0].value;
    expect(zod.safeParse({ s: validValue }).success).toBe(true);
    expect(zod.safeParse({ s: "otro" }).success).toBe(false);
    expect(zod.safeParse({ s: "" }).success).toBe(false);
  });

  it("valida checkbox requerido como array no vacio", () => {
    const field = { ...createField("checkbox"), id: "c", label: "C", required: true };
    const schema = makeSchema([field]);
    const zod = buildFormResponseSchema(schema);
    const validValue = field.options![0].value;
    expect(zod.safeParse({ c: [validValue] }).success).toBe(true);
    expect(zod.safeParse({ c: [] }).success).toBe(false);
  });

  it("ignora campos de layout", () => {
    const schema = makeSchema([
      { ...createField("heading"), id: "h", label: "H" },
      { ...createField("divider"), id: "d", label: "D" },
      { ...createField("text"), id: "name", label: "Nombre" },
    ]);
    const zod = buildFormResponseSchema(schema);
    const result = zod.safeParse({ name: "ok" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("h");
      expect(result.data).not.toHaveProperty("d");
    }
  });

  it("buildPageResponseSchema solo incluye campos de la pagina", () => {
    const schema = formSchema.parse({
      schemaVersion: 1,
      title: "Test",
      settings: { submitLabel: "Enviar", successMessage: "Ok" },
      pages: [
        { id: "p1", title: "P1", fields: [{ ...createField("text"), id: "a", label: "A", required: true }] },
        { id: "p2", title: "P2", fields: [{ ...createField("text"), id: "b", label: "B", required: true }] },
      ],
      rules: [],
    });
    const zod = buildPageResponseSchema(schema.pages[0]);
    expect(zod.safeParse({ a: "x" }).success).toBe(true);
    // b not required by this page schema
    expect(zod.safeParse({}).success).toBe(false);
  });
});
