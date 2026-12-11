import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormRenderer } from "@/features/renderer/form-renderer";
import { createField } from "@/features/builder/registry";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(overrides: Partial<FormSchema> = {}): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Formulario de prueba",
    description: "Descripcion de prueba",
    settings: { submitLabel: "Enviar", successMessage: "Gracias" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [
          { ...createField("text"), id: "f1", label: "Nombre", required: true },
          { ...createField("email"), id: "f2", label: "Correo" },
        ],
      },
    ],
    rules: [],
    ...overrides,
  });
}

describe("FormRenderer", () => {
  it("renderiza titulo, descripcion y campos de la primera pagina", () => {
    render(<FormRenderer schema={makeSchema()} />);

    expect(screen.getByRole("heading", { name: "Formulario de prueba" })).toBeInTheDocument();
    expect(screen.getByText("Descripcion de prueba")).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombre/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Correo/)).toBeInTheDocument();
  });

  it("muestra indicador de requerido", () => {
    render(<FormRenderer schema={makeSchema()} />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("renderiza solo la pagina indicada", () => {
    const schema = makeSchema({
      pages: [
        { id: "p1", title: "Pagina 1", fields: [{ ...createField("text"), id: "f1", label: "Campo A" }] },
        { id: "p2", title: "Pagina 2", fields: [{ ...createField("text"), id: "f2", label: "Campo B" }] },
      ],
    });

    render(<FormRenderer schema={schema} pageId="p2" />);
    expect(screen.queryByLabelText("Campo A")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Campo B")).toBeInTheDocument();
    expect(screen.getByText(/Pagina 2 de 2/)).toBeInTheDocument();
  });

  it("renderiza todas las paginas cuando showAllPages es true", () => {
    const schema = makeSchema({
      pages: [
        { id: "p1", title: "Pagina 1", fields: [{ ...createField("text"), id: "f1", label: "Campo A" }] },
        { id: "p2", title: "Pagina 2", fields: [{ ...createField("text"), id: "f2", label: "Campo B" }] },
      ],
    });

    render(<FormRenderer schema={schema} showAllPages />);
    expect(screen.getByLabelText("Campo A")).toBeInTheDocument();
    expect(screen.getByLabelText("Campo B")).toBeInTheDocument();
    expect(screen.getByText(/Pagina 1 de 2/)).toBeInTheDocument();
    expect(screen.getByText(/Pagina 2 de 2/)).toBeInTheDocument();
  });

  it("renderiza campos de layout basicos", () => {
    const schema = makeSchema({
      pages: [
        {
          id: "p1",
          title: "Pagina 1",
          fields: [
            { ...createField("heading"), id: "h1", label: "Seccion" },
            { ...createField("info"), id: "i1", label: "Info", settings: { content: "Texto ayuda" } },
            { ...createField("divider"), id: "d1", label: "Sep" },
            { ...createField("hidden"), id: "hd1", label: "Hidden", settings: { value: "tok" } },
          ],
        },
      ],
    });

    const { container } = render(<FormRenderer schema={schema} />);
    expect(screen.getByRole("heading", { name: "Seccion" })).toBeInTheDocument();
    expect(screen.getByText("Texto ayuda")).toBeInTheDocument();
    expect(container.querySelector("hr")).toBeInTheDocument();
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden).toBeInTheDocument();
    expect(hidden.value).toBe("tok");
  });
});
