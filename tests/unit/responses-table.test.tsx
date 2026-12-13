import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ResponsesTable } from "@/features/responses/components/responses-table";
import { formatResponseDateTime } from "@/features/responses/lib";

describe("ResponsesTable", () => {
  it("muestra formulario, version, resumen y enlace al detalle", () => {
    render(
      <ResponsesTable
        items={[
          {
            id: "response_1",
            formId: "form_1",
            formTitle: "Encuesta de satisfacción",
            formSlug: "encuesta-satisfaccion",
            formVersionId: "version_1",
            version: 3,
            submittedAt: "2026-12-13T10:30:00.000Z",
            preview: "Nombre: Ana · Color: Azul",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Encuesta de satisfacción" }),
    ).toHaveAttribute("href", "/responses?formId=form_1");
    expect(screen.getByText("v3")).toBeInTheDocument();
    expect(
      screen.getByText("Nombre: Ana · Color: Azul"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver/ })).toHaveAttribute(
      "href",
      "/responses/response_1",
    );
  });
});

describe("formatResponseDateTime", () => {
  it("formatea fechas ISO y tolera valores invalidos", () => {
    expect(formatResponseDateTime("2026-12-13T10:30:00.000Z")).toContain("2026");
    expect(formatResponseDateTime("no-es-fecha")).toBe("");
  });
});
