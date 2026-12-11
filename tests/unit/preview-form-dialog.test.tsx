import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { createField } from "@/features/builder/registry";
import { PreviewFormDialog } from "@/features/builder/components/preview-form-dialog";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Mi formulario",
    settings: { submitLabel: "Enviar", successMessage: "Ok" },
    pages: [
      {
        id: "p1",
        title: "Pagina 1",
        fields: [{ ...createField("text"), id: "f1", label: "Nombre" }],
      },
    ],
    rules: [],
  });
}

describe("PreviewFormDialog", () => {
  it("abre la vista previa y muestra el formulario", async () => {
    const user = userEvent.setup();
    render(<PreviewFormDialog schema={makeSchema()} />);

    await user.click(screen.getByRole("button", { name: /Vista previa/i }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Mi formulario")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enviar" })).toBeInTheDocument();
  });
});
