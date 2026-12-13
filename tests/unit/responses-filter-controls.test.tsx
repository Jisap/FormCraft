import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

import { ResponsesFilters } from "@/features/responses/components/responses-filters";

const forms = [
  {
    id: "form_1",
    title: "Encuesta",
    slug: "encuesta",
    responseCount: 3,
    versions: [
      {
        id: "version_2",
        version: 2,
        publishedAt: "2026-12-12T09:00:00.000Z",
        responseCount: 2,
      },
      {
        id: "version_1",
        version: 1,
        publishedAt: "2026-12-10T09:00:00.000Z",
        responseCount: 1,
      },
    ],
  },
];

describe("ResponsesFilters", () => {
  beforeEach(() => {
    push.mockClear();
  });

  it("envia formulario, version y rango de fechas a la URL", () => {
    render(<ResponsesFilters forms={forms} initial={{ page: 1 }} />);

    fireEvent.change(screen.getByLabelText("Formulario"), {
      target: { value: "form_1" },
    });
    fireEvent.change(screen.getByLabelText("Versión"), {
      target: { value: "version_2" },
    });
    fireEvent.change(screen.getByLabelText("Desde"), {
      target: { value: "2026-12-01" },
    });
    fireEvent.change(screen.getByLabelText("Hasta"), {
      target: { value: "2026-12-13" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Aplicar filtros/ }));

    expect(push).toHaveBeenCalledWith(
      "/responses?formId=form_1&versionId=version_2&from=2026-12-01&to=2026-12-13",
    );
  });

  it("resetea la version al cambiar de formulario", () => {
    render(
      <ResponsesFilters
        forms={forms}
        initial={{ page: 1, formId: "form_1", versionId: "version_2" }}
      />,
    );

    expect(screen.getByLabelText("Versión")).toBeEnabled();
    fireEvent.change(screen.getByLabelText("Formulario"), {
      target: { value: "" },
    });
    expect(screen.getByLabelText("Versión")).toBeDisabled();
  });

  it("limpia los filtros y vuelve a la ruta base", () => {
    render(
      <ResponsesFilters
        forms={forms}
        initial={{ page: 1, formId: "form_1", versionId: "version_2" }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Limpiar/ }));
    expect(push).toHaveBeenCalledWith("/responses");
  });
});
