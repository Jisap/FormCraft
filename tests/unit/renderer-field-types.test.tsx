import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createField } from "@/features/builder/registry";
import { FormRenderer } from "@/features/renderer/form-renderer";
import {
  FIELD_TYPES,
  formSchema,
  type FieldType,
  type FormSchema,
} from "@/lib/validations/form-schema";

function makeSchema(type: FieldType): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: `Formulario ${type}`,
    settings: { submitLabel: "Enviar", successMessage: "Ok" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [{ ...createField(type), id: type, label: `Campo ${type}` }],
      },
    ],
    rules: [],
  });
}

/**
 * Recorre todos los tipos del contrato para evitar que el renderer quede
 * desincronizado del registro centralizado de campos.
 */
describe("FormRenderer (cobertura de FIELD_TYPES)", () => {
  it.each(FIELD_TYPES)("renderiza el tipo %s", (type) => {
    const { container } = render(<FormRenderer schema={makeSchema(type)} />);
    const element = document.getElementById(`field-${type}`);

    switch (type) {
      case "heading":
        expect(screen.getByRole("heading", { name: "Campo heading" })).toBeInTheDocument();
        break;
      case "info":
        expect(screen.getByText("Campo info")).toBeInTheDocument();
        break;
      case "divider":
        expect(container.querySelector("hr")).toBeInTheDocument();
        break;
      case "hidden":
        expect(element).toHaveAttribute("type", "hidden");
        break;
      case "select":
        expect(element?.tagName.toLowerCase()).toBe("select");
        expect(screen.getByRole("option", { name: "Opción 1" })).toBeInTheDocument();
        break;
      case "radio":
        expect(screen.getByRole("radiogroup")).toBeInTheDocument();
        expect(screen.getAllByRole("radio")).toHaveLength(2);
        break;
      case "checkbox":
        expect(screen.getByRole("group")).toBeInTheDocument();
        expect(screen.getAllByRole("checkbox")).toHaveLength(2);
        break;
      case "textarea":
        expect(element?.tagName.toLowerCase()).toBe("textarea");
        break;
      default:
        expect(element?.tagName.toLowerCase()).toBe("input");
        expect(element).toHaveAttribute("type", type);
    }

    expect(
      screen.queryByText(/Tipo de campo no soportado/),
    ).not.toBeInTheDocument();
  });
});
