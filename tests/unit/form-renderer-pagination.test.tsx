import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createField } from "@/features/builder/registry";
import { FormRenderer } from "@/features/renderer/form-renderer";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(fields: { first: { required?: boolean }; second: { required?: boolean } }): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Formulario multipagina",
    settings: { submitLabel: "Enviar", successMessage: "Gracias" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [
          { ...createField("text"), id: "a", label: "Campo A", required: fields.first.required ?? false },
        ],
      },
      {
        id: "p2",
        title: "Pagina 2",
        fields: [
          { ...createField("text"), id: "b", label: "Campo B", required: fields.second.required ?? false },
        ],
      },
    ],
    rules: [],
  });
}

function getPage(container: HTMLElement, id: string): HTMLElement {
  const page = container.querySelector(`[data-page-id="${id}"]`);
  if (!(page instanceof HTMLElement)) {
    throw new Error(`Pagina ${id} no encontrada`);
  }
  return page;
}

describe("FormRenderer (paginacion)", () => {
  it("muestra una pagina cada vez y permite avanzar y volver", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FormRenderer schema={makeSchema({ first: {}, second: {} })} paginate />,
    );

    expect(getPage(container, "p1")).not.toHaveAttribute("hidden");
    expect(getPage(container, "p2")).toHaveAttribute("hidden");
    expect(screen.getByText("Paso 1 de 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(getPage(container, "p1")).toHaveAttribute("hidden");
    expect(getPage(container, "p2")).not.toHaveAttribute("hidden");
    expect(screen.getByText("Paso 2 de 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Anterior" }));
    expect(getPage(container, "p1")).not.toHaveAttribute("hidden");
  });

  it("bloquea el avance si la pagina actual no es valida", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FormRenderer schema={makeSchema({ first: { required: true }, second: {} })} paginate />,
    );

    await user.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("Este campo es obligatorio")).toBeInTheDocument();
    expect(getPage(container, "p1")).not.toHaveAttribute("hidden");
    expect(getPage(container, "p2")).toHaveAttribute("hidden");
  });

  it("envia el formulario completo desde la ultima pagina", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <FormRenderer
        schema={makeSchema({ first: { required: true }, second: { required: true } })}
        paginate
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText(/Campo A/), "Ana");
    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    await user.type(screen.getByLabelText(/Campo B/), "Beta");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ a: "Ana", b: "Beta" });
    expect(await screen.findByText("Gracias")).toBeInTheDocument();
  });

  it("con una sola pagina no muestra navegacion", () => {
    const schema = formSchema.parse({
      schemaVersion: 1,
      title: "Simple",
      settings: { submitLabel: "Enviar", successMessage: "Ok" },
      pages: [
        {
          id: "p1",
          title: "Pagina 1",
          fields: [{ ...createField("text"), id: "a", label: "Campo A" }],
        },
      ],
      rules: [],
    });

    render(<FormRenderer schema={schema} paginate />);
    expect(screen.queryByRole("button", { name: "Siguiente" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Paso 1 de/)).not.toBeInTheDocument();
  });
});
