import { describe, expect, it } from "vitest";

import { formSchema } from "@/lib/validations/form-schema";

const validForm = {
  schemaVersion: 1,
  title: "Formulario de contacto",
  description: "Envíanos tu consulta",
  pages: [
    {
      id: "page_1",
      title: "Datos personales",
      fields: [
        {
          id: "field_name",
          type: "text",
          label: "Nombre",
          required: true,
          settings: { placeholder: "Tu nombre" },
        },
        {
          id: "field_email",
          type: "email",
          label: "Correo electrónico",
          required: true,
        },
      ],
    },
  ],
};

describe("formSchema", () => {
  it("acepta un esquema válido y aplica los valores por defecto", () => {
    const parsed = formSchema.parse(validForm);

    expect(parsed.settings.submitLabel).toBe("Enviar");
    expect(parsed.rules).toEqual([]);
    expect(parsed.pages[0]?.fields).toHaveLength(2);
  });

  it("rechaza una versión de esquema desconocida", () => {
    const result = formSchema.safeParse({ ...validForm, schemaVersion: 2 });

    expect(result.success).toBe(false);
  });

  it("rechaza IDs de campo duplicados", () => {
    const duplicated = {
      ...validForm,
      pages: [
        {
          ...validForm.pages[0],
          fields: [
            { id: "field_1", type: "text", label: "Uno" },
            { id: "field_1", type: "text", label: "Dos" },
          ],
        },
      ],
    };

    const result = formSchema.safeParse(duplicated);

    expect(result.success).toBe(false);
  });

  it("rechaza tipos de campo no soportados", () => {
    const invalid = {
      ...validForm,
      pages: [
        {
          id: "page_1",
          title: "Página",
          fields: [{ id: "field_1", type: "signature", label: "Firma" }],
        },
      ],
    };

    const result = formSchema.safeParse(invalid);

    expect(result.success).toBe(false);
  });
});
