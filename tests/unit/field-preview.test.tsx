import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldPreview } from "@/features/builder/components/field-preview";
import { createField } from "@/features/builder/registry";
import { FIELD_TYPES } from "@/lib/validations/form-schema";

describe("field preview", () => {
  it("renderiza todos los tipos de campo sin errores", () => {
    for (const type of FIELD_TYPES) {
      const { unmount } = render(<FieldPreview field={createField(type)} />);
      unmount();
    }
  });

  it("muestra las opciones de un desplegable deshabilitado", () => {
    const { container } = render(<FieldPreview field={createField("select")} />);

    const select = container.querySelector("select");
    expect(select).toBeDisabled();
    expect(screen.getByText("Opción 1")).toBeInTheDocument();
    expect(screen.getByText("Opción 2")).toBeInTheDocument();
  });

  it("muestra la etiqueta de un encabezado y el texto informativo", () => {
    const heading = createField("heading");
    const { unmount } = render(<FieldPreview field={heading} />);
    expect(screen.getByText(heading.label)).toBeInTheDocument();
    unmount();

    const info = createField("info");
    info.settings.content = "Instrucciones de ejemplo";
    render(<FieldPreview field={info} />);
    expect(screen.getByText("Instrucciones de ejemplo")).toBeInTheDocument();
  });

  it("indica cuando un campo de selección no tiene opciones", () => {
    const field = createField("radio");
    field.options = [];
    render(<FieldPreview field={field} />);
    expect(screen.getByText("Sin opciones")).toBeInTheDocument();
  });
});
