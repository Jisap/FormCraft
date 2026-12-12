import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createField } from "@/features/builder/registry";
import { FormRenderer } from "@/features/renderer/form-renderer";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(overrides: Partial<FormSchema> = {}): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Formulario",
    description: "Desc",
    settings: { submitLabel: "Enviar", successMessage: "Gracias por responder" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [
          { ...createField("text"), id: "name", label: "Nombre", required: true },
          { ...createField("email"), id: "email", label: "Correo", required: false },
        ],
      },
    ],
    rules: [],
    ...overrides,
  });
}

describe("FormRenderer (interactivo)", () => {
  it("muestra errores de validacion al enviar vacio un campo requerido", async () => {
    const user = userEvent.setup();
    render(<FormRenderer schema={makeSchema()} />);

    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByText("Este campo es obligatorio")).toBeInTheDocument();
  });

  it("envia valores validos y muestra mensaje de exito", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<FormRenderer schema={makeSchema()} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Nombre/), "Ana");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ name: "Ana" });
    expect(await screen.findByText("Gracias por responder")).toBeInTheDocument();
  });

  it("muestra el error del servidor y no marca exito", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error("No se pudo enviar el formulario."));
    render(<FormRenderer schema={makeSchema()} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Nombre/), "Ana");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(
      await screen.findByText("No se pudo enviar el formulario."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Gracias por responder")).not.toBeInTheDocument();
  });

  it("valida formato de email", async () => {
    const user = userEvent.setup();
    render(<FormRenderer schema={makeSchema()} />);

    await user.type(screen.getByLabelText(/Nombre/), "Ana");
    await user.type(screen.getByLabelText(/Correo/), "nope");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByText("Introduce un correo valido")).toBeInTheDocument();
  });

  it("valida seleccion requerida", async () => {
    const user = userEvent.setup();
    const schema = makeSchema({
      pages: [
        {
          id: "p1",
          title: "P1",
          fields: [{ ...createField("select"), id: "opt", label: "Opcion", required: true }],
        },
      ],
    });
    render(<FormRenderer schema={schema} />);

    await user.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
