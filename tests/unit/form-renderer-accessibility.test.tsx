import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { createField } from "@/features/builder/registry";
import { FormRenderer } from "@/features/renderer/form-renderer";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Formulario accesible",
    settings: { submitLabel: "Enviar", successMessage: "Gracias" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [
          { ...createField("text"), id: "name", label: "Nombre", description: "Tu nombre completo", required: true },
          { ...createField("radio"), id: "plan", label: "Plan", required: true },
          { ...createField("checkbox"), id: "extras", label: "Extras" },
        ],
      },
    ],
    rules: [],
  });
}

describe("FormRenderer (accesibilidad)", () => {
  it("anuncia el caracter obligatorio y marca aria-required", () => {
    render(<FormRenderer schema={makeSchema()} />);

    const input = screen.getByRole("textbox", { name: /Nombre/ });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-required", "true");
    expect(screen.getAllByText("(obligatorio)")).toHaveLength(2);
  });

  it("nombra los grupos de radio y checkbox", () => {
    render(<FormRenderer schema={makeSchema()} />);

    expect(screen.getByRole("radiogroup", { name: /Plan/ })).toHaveAttribute("aria-required", "true");
    expect(screen.getByRole("group", { name: /Extras/ })).toBeInTheDocument();
  });

  it("asocia la descripcion y el error al control", async () => {
    const user = userEvent.setup();
    render(<FormRenderer schema={makeSchema()} />);

    const input = screen.getByRole("textbox", { name: /Nombre/ });
    const description = screen.getByText("Tu nombre completo");
    expect(input).toHaveAttribute("aria-describedby", description.id);

    await user.click(screen.getByRole("button", { name: "Enviar" }));

    const alert = await screen.findByText("Este campo es obligatorio");
    expect(alert).toHaveAttribute("role", "alert");
    expect(input.getAttribute("aria-describedby")).toContain(alert.id);
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("expone el exito como estado accesible", async () => {
    const user = userEvent.setup();
    render(<FormRenderer schema={makeSchema()} />);

    await user.type(screen.getByRole("textbox", { name: /Nombre/ }), "Ana");
    await user.click(screen.getAllByRole("radio")[0]);
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Gracias");
  });

  it("respeta el nivel configurado en los encabezados", () => {
    const schema = formSchema.parse({
      schemaVersion: 1,
      title: "Niveles",
      settings: { submitLabel: "Enviar", successMessage: "Ok" },
      pages: [
        {
          id: "p1",
          title: "Pagina 1",
          fields: [
            { ...createField("heading"), id: "h2", label: "Seccion dos", settings: { level: "h2" } },
            { ...createField("heading"), id: "h3", label: "Seccion tres", settings: { level: "h3" } },
          ],
        },
      ],
      rules: [],
    });

    render(<FormRenderer schema={schema} />);
    expect(screen.getByRole("heading", { level: 2, name: "Seccion dos" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Seccion tres" })).toBeInTheDocument();
  });
});
