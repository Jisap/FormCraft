import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldControl } from "@/features/renderer/field-control";
import { createField } from "@/features/builder/registry";
import type { FieldType, FormField } from "@/lib/validations/form-schema";

function makeField(type: FieldType, overrides: Partial<FormField> = {}): FormField {
  return { ...createField(type), ...overrides };
}

describe("FieldControl (choice types)", () => {
  it("renderiza select con placeholder y opciones", () => {
    const field = makeField("select", { id: "s1" });
    render(<FieldControl field={field} id="s1" />);

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.tagName.toLowerCase()).toBe("select");
    expect(screen.getByRole("option", { name: "Selecciona una opcion" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Opción 1" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Opción 2" })).toBeInTheDocument();
  });

  it("renderiza select con placeholder personalizado", () => {
    const field = makeField("select", {
      id: "s2",
      settings: { placeholder: "Elige una" },
    });
    render(<FieldControl field={field} id="s2" />);
    expect(screen.getByRole("option", { name: "Elige una" })).toBeInTheDocument();
  });

  it("renderiza radio group con opciones", () => {
    const field = makeField("radio", { id: "r1" });
    render(<FieldControl field={field} id="r1" />);

    const group = screen.getByRole("radiogroup");
    expect(group).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);
    expect(radios[0]).toHaveAttribute("name", "r1");
    expect(screen.getByText("Opción 1")).toBeInTheDocument();
  });

  it("renderiza radio sin opciones con mensaje", () => {
    const field = makeField("radio", { id: "r2", options: [] });
    render(<FieldControl field={field} id="r2" />);
    expect(screen.getByText("Sin opciones")).toBeInTheDocument();
  });

  it("renderiza checkbox group con opciones", () => {
    const field = makeField("checkbox", { id: "c1" });
    render(<FieldControl field={field} id="c1" />);

    expect(screen.getByRole("group")).toBeInTheDocument();
    const checks = screen.getAllByRole("checkbox");
    expect(checks).toHaveLength(2);
    expect(checks[0]).toHaveAttribute("name", "c1");
  });

  it("renderiza checkbox sin opciones con mensaje", () => {
    const field = makeField("checkbox", { id: "c2", options: [] });
    render(<FieldControl field={field} id="c2" />);
    expect(screen.getByText("Sin opciones")).toBeInTheDocument();
  });
});
