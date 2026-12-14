import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RuleBuilder } from "@/features/builder/components/rule-builder";
import { createField } from "@/features/builder/registry";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Prueba",
    pages: [
      {
        id: "page_1",
        title: "Página 1",
        fields: [
          { ...createField("text"), id: "source", label: "Origen", required: true },
          { ...createField("select"), id: "target", label: "Destino", options: [] },
          { ...createField("heading"), id: "layout", label: "Layout" },
        ],
      },
    ],
    rules: [],
  });
}

function renderBuilder(overrides: Partial<Parameters<typeof RuleBuilder>[0]> = {}) {
  const props: Parameters<typeof RuleBuilder>[0] = {
    field: makeSchema().pages[0]?.fields.find((f) => f.id === "target") ?? null,
    scheme: makeSchema(),
    rules: [],
    onAddRule: () => {},
    onUpdateRule: () => {},
    onRemoveRule: () => {},
    ...overrides,
  };
  return { ...render(<RuleBuilder {...props} />), props };
}

describe("RuleBuilder", () => {
  it("pide seleccionar un campo cuando no hay ninguno", () => {
    render(<RuleBuilder field={null} scheme={makeSchema()} rules={[]} onAddRule={() => {}} onUpdateRule={() => {}} onRemoveRule={() => {}} />);
    expect(screen.getByText(/Selecciona un campo para configurar sus reglas./)).toBeInTheDocument();
  });

  it("muestra campos de origen, operador, valor y acción", () => {
    renderBuilder();
    expect(screen.getByLabelText(/Campo de origen/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Condición/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Valor/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Acción/)).toBeInTheDocument();
    const source = screen.getByLabelText(/Campo de origen/) as HTMLSelectElement;
    expect(source.options[0]?.text).toBe("Origen");
    // El encabezado y el propio campo objetivo no son origen válido.
    expect([...source.options].map((o) => o.text)).not.toContain("Destino");
    expect([...source.options].map((o) => o.text)).not.toContain("Layout");
  });

  it("oculta el valor cuando el operador es is_empty", () => {
    renderBuilder();
    const operator = screen.getByLabelText(/Condición/) as HTMLSelectElement;
    fireEvent.change(operator, { target: { value: "is_empty" } });
    expect(screen.queryByLabelText(/Valor/)).not.toBeInTheDocument();
  });

  it("añade una regla al pulsar Añadir regla", () => {
    const onAddRule = vi.fn();
    renderBuilder({ onAddRule });
    const operator = screen.getByLabelText(/Condición/) as HTMLSelectElement;
    fireEvent.change(operator, { target: { value: "equals" } });
    const value = screen.getByLabelText(/Valor/) as HTMLInputElement;
    fireEvent.change(value, { target: { value: "Si" } });
    const action = screen.getByLabelText(/Acción/) as HTMLSelectElement;
    fireEvent.change(action, { target: { value: "hide" } });
    fireEvent.click(screen.getByRole("button", { name: /Añadir regla/ }));

    expect(onAddRule).toHaveBeenCalledTimes(1);
    expect(onAddRule.mock.calls[0][0]).toMatchObject({
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
  });

  it("muestra reglas existentes y permite actualizarlas y eliminarlas", () => {
    const onUpdateRule = vi.fn();
    const onRemoveRule = vi.fn();
    renderBuilder({
      rules: [
        {
          id: "rule_1",
          sourceField: "source",
          operator: "equals",
          value: "Si",
          action: "hide",
          targetField: "target",
        },
      ],
      onUpdateRule,
      onRemoveRule,
    });

    // La regla existente se renderiza como fila.
    expect(screen.getByLabelText(/Origen de la regla 1/)).toBeInTheDocument();
    const action = screen.getByLabelText(/Acción de la regla 1/) as HTMLSelectElement;
    expect(action.value).toBe("hide");

    const condition = screen.getByLabelText(/Condición de la regla 1/) as HTMLSelectElement;
    fireEvent.change(condition, { target: { value: "not_equals" } });
    expect(onUpdateRule).toHaveBeenCalledWith("rule_1", { operator: "not_equals" });

    fireEvent.click(screen.getByRole("button", { name: /Eliminar regla/ }));
    expect(onRemoveRule).toHaveBeenCalledWith("rule_1");
  });

  it("deshabilita añadir regla cuando no hay campos de origen", () => {
    const schema = formSchema.parse({
      schemaVersion: 1,
      title: "Prueba",
      pages: [{ id: "page_1", title: "Página 1", fields: [{ ...createField("heading"), id: "only", label: "Solo layout" }] }],
      rules: [],
    });
    const onAddRule = vi.fn();
    renderBuilder({ scheme: schema, onAddRule });
    const button = screen.getByRole("button", { name: /Añadir regla/ });
    expect(button).toBeDisabled();
  });
});
