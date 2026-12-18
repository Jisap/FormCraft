import { describe, expect, it } from "vitest";

import { generateHtmlForm, generateReactForm } from "@/features/builder/code-export";
import { getFormTemplate } from "@/features/dashboard/templates";

describe("code-export", () => {
  const schema = getFormTemplate("contact").buildSchema("Contacto");

  it("genera HTML estático con los campos del formulario", () => {
    const html = generateHtmlForm(schema);
    expect(html).toContain("<form method=\"post\">");
    expect(html).toContain("<h2>Contacto</h2>");
    expect(html).toContain("name=\"field-name\"");
    expect(html).toContain("type=\"email\"");
    expect(html).toContain("<textarea");
  });

  it("genera componente React con react-hook-form y zod", () => {
    const code = generateReactForm(schema);
    expect(code).toContain("useForm");
    expect(code).toContain("zodResolver");
    expect(code).toContain("z.object");
    expect(code).toContain("ExportedForm");
    expect(code).toContain("register(\"field-email\")");
  });
});
