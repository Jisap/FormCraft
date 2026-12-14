import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FormRenderer } from "@/features/renderer/form-renderer";
import { createField } from "@/features/builder/registry";
import {
  formSchema,
  type ConditionRule,
  type FormSchema,
} from "@/lib/validations/form-schema";

function makeSchema(overrides: Partial<FormSchema> = {}): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Condiciones",
    settings: { submitLabel: "Enviar", successMessage: "Ok" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [
          { ...createField("text"), id: "src", label: "Origen" },
          { ...createField("text"), id: "dst", label: "Destino", required: true },
        ],
      },
    ],
    rules: [],
    ...overrides,
  });
}

function rule(overrides: Partial<ConditionRule> = {}): ConditionRule {
  return {
    id: "r1",
    sourceField: "src",
    operator: "equals",
    value: "Si",
    action: "hide",
    targetField: "dst",
    ...overrides,
  };
}

describe("FormRenderer con reglas condicionales", () => {
  it("oculta el campo destino cuando se cumple la regla y lo vuelve a mostrar", async () => {
    const user = userEvent.setup();
    render(<FormRenderer schema={makeSchema({ rules: [rule()] })} />);

    expect(screen.getByLabelText(/Origen/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Destino/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Origen/), "Si");

    expect(screen.queryByLabelText(/Destino/)).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Origen/));

    expect(screen.getByLabelText(/Destino/)).toBeInTheDocument();
  });

  it("no envia ni valida los campos ocultos, aunque sean requeridos", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <FormRenderer
        schema={makeSchema({ rules: [rule()] })}
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText(/Origen/), "Si");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ src: "Si" });
    expect(screen.queryByText("Este campo es obligatorio")).not.toBeInTheDocument();
  });

  it("envia ambos campos cuando ninguno está oculto", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <FormRenderer
        schema={makeSchema({ rules: [rule()] })}
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText(/Origen/), "hola");
    await user.type(screen.getByLabelText(/Destino/), "mundo");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ src: "hola", dst: "mundo" });
  });

  it("no envia el campo oculto aunque tenga valor", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <FormRenderer
        schema={makeSchema({ rules: [rule()] })}
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText(/Origen/), "Si");
    expect(screen.queryByLabelText(/Destino/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ src: "Si" });
  });

  it("oculta desde el principio cuando la regla usa is_empty y el origen esta vacio", async () => {
    render(
      <FormRenderer
        schema={makeSchema({ rules: [rule({ operator: "is_empty" })] })}
      />,
    );

    expect(screen.queryByLabelText(/Destino/)).not.toBeInTheDocument();
  });
});
