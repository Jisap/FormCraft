import { describe, expect, it } from "vitest";

import {
  MAX_FORM_TITLE_LENGTH,
  buildDefaultFormSchema,
  buildDuplicateTitle,
  buildFormSlug,
  slugify,
  updateDraftSchemaDetails,
  updateDraftSchemaTitle,
} from "@/features/dashboard/lib";
import { formSchema } from "@/lib/validations/form-schema";

describe("slugify", () => {
  it("normaliza acentos, espacios y símbolos", () => {
    expect(slugify("Encuesta de satisfacción 2026")).toBe(
      "encuesta-de-satisfaccion-2026",
    );
    expect(slugify("  ¡Hola, mundo!  ")).toBe("hola-mundo");
  });

  it("devuelve un valor por defecto si no quedan caracteres válidos", () => {
    expect(slugify("¿¿¿")).toBe("formulario");
    expect(slugify("")).toBe("formulario");
  });
});

describe("buildFormSlug", () => {
  it("añade un sufijo aleatorio al slug base", () => {
    expect(buildFormSlug("Mi formulario")).toMatch(
      /^mi-formulario-[a-z0-9]{8}$/,
    );
  });
});

describe("buildDuplicateTitle", () => {
  it("antepone «Copia de»", () => {
    expect(buildDuplicateTitle("Contacto")).toBe("Copia de Contacto");
  });

  it("recorta al límite máximo", () => {
    const title = "a".repeat(MAX_FORM_TITLE_LENGTH);
    const result = buildDuplicateTitle(title);

    expect(result.length).toBeLessThanOrEqual(MAX_FORM_TITLE_LENGTH);
    expect(result.startsWith("Copia de ")).toBe(true);
  });
});

describe("buildDefaultFormSchema", () => {
  it("genera un esquema válido con una página vacía", () => {
    const schema = buildDefaultFormSchema("Mi formulario");

    expect(formSchema.safeParse(schema).success).toBe(true);
    expect(schema.title).toBe("Mi formulario");
    expect(schema.pages).toHaveLength(1);
    expect(schema.pages[0].fields).toEqual([]);
    expect(schema.settings.submitLabel).toBe("Enviar");
  });
});

describe("updateDraftSchemaTitle", () => {
  it("actualiza el título de un borrador con forma de objeto", () => {
    expect(updateDraftSchemaTitle({ title: "Viejo", pages: [] }, "Nuevo")).toEqual({
      title: "Nuevo",
      pages: [],
    });
  });

  it("no toca valores que no son objetos", () => {
    expect(updateDraftSchemaTitle(null, "Nuevo")).toBeNull();
    expect(updateDraftSchemaTitle([1, 2], "Nuevo")).toEqual([1, 2]);
    expect(updateDraftSchemaTitle("texto", "Nuevo")).toBe("texto");
  });
});

describe("updateDraftSchemaDetails", () => {
  it("actualiza título y descripción", () => {
    expect(
      updateDraftSchemaDetails(
        { title: "Viejo", pages: [] },
        { title: "Nuevo", description: "  Detalles  " },
      ),
    ).toEqual({ title: "Nuevo", description: "Detalles", pages: [] });
  });

  it("elimina la descripción cuando queda vacía", () => {
    expect(
      updateDraftSchemaDetails(
        { title: "Viejo", description: "Antigua", pages: [] },
        { title: "Nuevo", description: "   " },
      ),
    ).toEqual({ title: "Nuevo", pages: [] });
  });

  it("no toca valores que no son objetos", () => {
    expect(updateDraftSchemaDetails(null, { title: "Nuevo" })).toBeNull();
    expect(updateDraftSchemaDetails([1, 2], { title: "Nuevo" })).toEqual([1, 2]);
  });
});
