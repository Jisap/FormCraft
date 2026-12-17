import { describe, expect, it } from "vitest";

import { FORM_TEMPLATES, getFormTemplate } from "@/features/dashboard/templates";
import { formSchema } from "@/lib/validations/form-schema";

describe("FORM_TEMPLATES", () => {
  it("genera esquemas válidos para todas las plantillas", () => {
    expect(FORM_TEMPLATES.length).toBeGreaterThanOrEqual(4);

    for (const tpl of FORM_TEMPLATES) {
      const schema = tpl.buildSchema("Título de prueba");
      const parsed = formSchema.safeParse(schema);
      expect(parsed.success, `Plantilla ${tpl.id} inválida`).toBe(true);
    }
  });

  it("devuelve la plantilla solicitada o blank por defecto", () => {
    expect(getFormTemplate("contact").id).toBe("contact");
    expect(getFormTemplate(undefined).id).toBe("blank");
  });
});
