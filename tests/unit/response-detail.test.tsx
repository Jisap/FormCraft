import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ResponseDetailView } from "@/features/responses/components/response-detail";
import { formSchema } from "@/lib/validations/form-schema";

const schema = formSchema.parse({
  schemaVersion: 1,
  title: "Encuesta",
  pages: [
    {
      id: "p1",
      title: "Datos",
      fields: [
        { id: "name", type: "text", label: "Nombre" },
        {
          id: "color",
          type: "select",
          label: "Color",
          options: [{ id: "o1", label: "Azul", value: "blue" }],
        },
      ],
    },
  ],
});

const baseResponse = {
  id: "response_1",
  submittedAt: "2026-12-13T10:30:00.000Z",
  answers: { name: "Ana", color: "blue" },
  metadata: null,
  form: { id: "form_1", title: "Encuesta de satisfacción", slug: "encuesta" },
  version: {
    id: "version_3",
    version: 3,
    publishedAt: "2026-12-12T09:00:00.000Z",
  },
};

describe("ResponseDetailView", () => {
  it("muestra las etiquetas de la version y sus valores", () => {
    render(<ResponseDetailView response={{ ...baseResponse, schema }} />);

    expect(screen.getByRole("heading", { name: "Datos" })).toBeInTheDocument();
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.getByText("Color")).toBeInTheDocument();
    expect(screen.getByText("Azul")).toBeInTheDocument();
    expect(screen.getByText("v3")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Encuesta de satisfacción" }),
    ).toHaveAttribute("href", "/responses?formId=form_1");
  });

  it("recurre a los valores originales si el esquema no es valido", () => {
    render(<ResponseDetailView response={{ ...baseResponse, schema: null }} />);

    expect(screen.getByText("Esquema no disponible")).toBeInTheDocument();
    expect(screen.getByText("Valores originales")).toBeInTheDocument();
    expect(screen.getByText("name")).toBeInTheDocument();
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });
});
