import { describe, expect, it } from "vitest";

import {
  buildResponseDetailHref,
  buildResponseExportFileName,
  buildResponseExportHref,
  buildResponseWhere,
  buildResponsesHref,
  getSubmittedAtRange,
  hasActiveResponseFilters,
  isValidResponseDate,
  parseResponsesSearch,
} from "@/features/responses/filters";

describe("parseResponsesSearch", () => {
  it("lee y normaliza los parametros de la URL", () => {
    expect(
      parseResponsesSearch({
        page: "3",
        formId: "form_1",
        versionId: "ver-2",
        from: "2026-12-01",
        to: "2026-12-31",
      }),
    ).toEqual({
      page: 3,
      formId: "form_1",
      versionId: "ver-2",
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });

  it("descarta valores invalidos y usa la pagina 1 por defecto", () => {
    expect(
      parseResponsesSearch({
        page: "-4",
        formId: "form con espacios",
        versionId: "x".repeat(80),
        from: "2026-13-01",
        to: "no-es-fecha",
      }),
    ).toEqual({ page: 1 });
  });

  it("intercambia el rango cuando las fechas vienen al reves", () => {
    expect(
      parseResponsesSearch({ from: "2026-12-31", to: "2026-12-01" }),
    ).toMatchObject({ from: "2026-12-01", to: "2026-12-31" });
  });
});

describe("isValidResponseDate", () => {
  it("solo acepta fechas reales en formato ISO corto", () => {
    expect(isValidResponseDate("2026-02-28")).toBe(true);
    expect(isValidResponseDate("2024-02-29")).toBe(true);
    expect(isValidResponseDate("2026-02-30")).toBe(false);
    expect(isValidResponseDate("13/12/2026")).toBe(false);
  });
});

describe("buildResponseWhere", () => {
  it("siempre limita por propietario y aplica los filtros", () => {
    expect(
      buildResponseWhere("user_1", {
        formId: "form_1",
        versionId: "version_1",
        from: "2026-12-01",
        to: "2026-12-31",
      }),
    ).toEqual({
      form: { ownerId: "user_1" },
      formId: "form_1",
      formVersionId: "version_1",
      submittedAt: {
        gte: new Date("2026-12-01T00:00:00.000Z"),
        lte: new Date("2026-12-31T23:59:59.999Z"),
      },
    });
  });

  it("no añade rango si no hay fechas", () => {
    expect(buildResponseWhere("user_1", {})).toEqual({
      form: { ownerId: "user_1" },
    });
  });
});

describe("getSubmittedAtRange", () => {
  it("incluye el dia final completo", () => {
    expect(getSubmittedAtRange({ to: "2026-12-13" })).toEqual({
      lte: new Date("2026-12-13T23:59:59.999Z"),
    });
  });
});

describe("hasActiveResponseFilters", () => {
  it("detecta si hay algun filtro activo", () => {
    expect(hasActiveResponseFilters({})).toBe(false);
    expect(hasActiveResponseFilters({ formId: "form_1" })).toBe(true);
    expect(hasActiveResponseFilters({ from: "2026-12-01" })).toBe(true);
  });
});

describe("buildResponsesHref", () => {
  it("omite la pagina 1 y conserva los filtros", () => {
    expect(
      buildResponsesHref({
        page: 1,
        formId: "form_1",
        versionId: "version_1",
        from: "2026-12-01",
      }),
    ).toBe("/responses?formId=form_1&versionId=version_1&from=2026-12-01");
  });

  it("permite sobrescribir la pagina", () => {
    expect(
      buildResponsesHref(
        { page: 2, formId: "form_1" },
        { page: 3, versionId: "version_1" },
      ),
    ).toBe("/responses?formId=form_1&versionId=version_1&page=3");
  });

  it("devuelve la ruta limpia sin parametros", () => {
    expect(buildResponsesHref({ page: 1 })).toBe("/responses");
  });
});

describe("buildResponseDetailHref", () => {
  it("codifica el id de la respuesta", () => {
    expect(buildResponseDetailHref("abc_123")).toBe("/responses/abc_123");
  });
});

describe("buildResponseExportHref", () => {
  it("incluye version y fechas, pero no la pagina", () => {
    expect(
      buildResponseExportHref("form_1", {
        versionId: "version_1",
        from: "2026-12-01",
        to: "2026-12-31",
      }),
    ).toBe(
      "/api/forms/form_1/responses/export?versionId=version_1&from=2026-12-01&to=2026-12-31",
    );
  });
});

describe("buildResponseExportFileName", () => {
  it("normaliza el slug y añade la extension", () => {
    expect(buildResponseExportFileName("Encuesta de satisfacción")).toBe(
      "encuesta-de-satisfaccion-respuestas.csv",
    );
    expect(buildResponseExportFileName("¿¿")).toBe("formulario-respuestas.csv");
  });
});
