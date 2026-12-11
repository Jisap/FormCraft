import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createField } from "@/features/builder/registry";
import { FormRenderer } from "@/features/renderer/form-renderer";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Especiales",
    settings: { submitLabel: "Enviar", successMessage: "Ok" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [
          { ...createField("date"), id: "d1", label: "Fecha" },
          { ...createField("time"), id: "t1", label: "Hora" },
          { ...createField("hidden"), id: "h1", label: "Token", settings: { value: "abc" } },
          { ...createField("heading"), id: "hd", label: "Seccion" },
          { ...createField("info"), id: "i1", label: "Info", settings: { content: "Ayuda" } },
          { ...createField("divider"), id: "dv", label: "Div" },
        ],
      },
    ],
    rules: [],
  });
}

describe("FormRenderer special types", () => {
  it("renderiza date, time, hidden y layout", () => {
    const { container } = render(<FormRenderer schema={makeSchema()} />);

    expect(container.querySelector('input[type="date"]#field-d1')).toBeInTheDocument();
    expect(container.querySelector('input[type="time"]#field-t1')).toBeInTheDocument();
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden).toBeInTheDocument();
    expect(hidden.value).toBe("abc");
    expect(screen.getByText("Seccion")).toBeInTheDocument();
    expect(screen.getByText("Ayuda")).toBeInTheDocument();
    expect(container.querySelector("hr")).toBeInTheDocument();
  });
});
