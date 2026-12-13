import { describe, expect, it } from "vitest";

import {
  buildCsvColumns,
  buildFallbackSchema,
  buildResponsePreview,
  buildResponseSections,
  buildResponsesCsv,
  escapeCsvCell,
  formatFieldAnswer,
  formatResponseValue,
  listResponseFields,
  readAnswers,
} from "@/features/responses/lib";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

function makeSchema(labels: string[]): FormSchema {
  return formSchema.parse({
    schemaVersion: 1,
    title: "Encuesta",
    pages: [
      {
        id: "p1",
        title: "Datos",
        fields: [
          {
            id: "heading",
            type: "heading",
            label: "Encabezado",
          },
          {
            id: "name",
            type: "text",
            label: labels[0] ?? "Nombre",
          },
          {
            id: "color",
            type: "select",
            label: "Color",
            options: [
              { id: "o1", label: "Rojo", value: "red" },
              { id: "o2", label: "Azul", value: "blue" },
            ],
          },
          {
            id: "topics",
            type: "checkbox",
            label: "Temas",
            options: [
              { id: "t1", label: "Diseño", value: "design" },
              { id: "t2", label: "Código", value: "code" },
            ],
          },
          {
            id: "divider",
            type: "divider",
            label: "Separador",
          },
        ],
      },
      {
        id: "p2",
        title: "Extra",
        fields: [
          {
            id: "notes",
            type: "textarea",
            label: labels[1] ?? "Notas",
          },
        ],
      },
    ],
  });
}

describe("readAnswers", () => {
  it("solo acepta objetos planos", () => {
    expect(readAnswers({ name: "Ana" })).toEqual({ name: "Ana" });
    expect(readAnswers([1, 2])).toEqual({});
    expect(readAnswers(null)).toEqual({});
    expect(readAnswers("hola")).toEqual({});
  });
});

describe("listResponseFields", () => {
  it("excluye los campos de layout y conserva el orden del esquema", () => {
    const fields = listResponseFields(makeSchema([]));

    expect(fields.map((field) => field.id)).toEqual([
      "name",
      "color",
      "topics",
      "notes",
    ]);
    expect(fields[0]).toMatchObject({ pageId: "p1", pageTitle: "Datos" });
    expect(fields[3]).toMatchObject({ pageId: "p2", pageTitle: "Extra" });
  });
});

describe("formatFieldAnswer", () => {
  it("traduce los valores de opciones a sus etiquetas", () => {
    const schema = makeSchema([]);
    const color = listResponseFields(schema).find((field) => field.id === "color")!;
    const topics = listResponseFields(schema).find(
      (field) => field.id === "topics",
    )!;

    expect(formatFieldAnswer(color, "blue")).toBe("Azul");
    expect(formatFieldAnswer(color, "violet")).toBe("violet");
    expect(formatFieldAnswer(topics, ["design", "code"])).toBe("Diseño, Código");
  });

  it("formatea escalares, listas y valores vacíos", () => {
    expect(formatResponseValue(null)).toBe("");
    expect(formatResponseValue(true)).toBe("Sí");
    expect(formatResponseValue(42)).toBe("42");
    expect(formatResponseValue(["a", "", "b"])).toBe("a, b");
    expect(formatResponseValue({ a: 1 })).toBe('{"a":1}');
  });
});

describe("buildResponsePreview", () => {
  it("resume las primeras respuestas con su etiqueta", () => {
    const preview = buildResponsePreview(makeSchema([]), {
      name: "Ana",
      color: "red",
      topics: ["design"],
      notes: "",
    });

    expect(preview).toBe("Nombre: Ana · Color: Rojo");
  });

  it("indica cuando no hay respuestas y recorta textos largos", () => {
    expect(buildResponsePreview(makeSchema([]), {})).toBe("Sin respuestas");

    const preview = buildResponsePreview(
      makeSchema([]),
      { name: "a".repeat(300) },
      1,
    );

    expect(preview.length).toBeLessThanOrEqual(160);
    expect(preview.endsWith("…")).toBe(true);
  });
});

describe("buildResponseSections", () => {
  it("agrupa por pagina y conserva etiquetas de la version", () => {
    const sections = buildResponseSections(makeSchema([]), {
      name: "Ana",
      color: "blue",
      topics: ["code"],
      notes: "Hola",
    });

    expect(sections).toHaveLength(2);
    expect(sections[0].pageTitle).toBe("Datos");
    expect(sections[0].rows.map((row) => [row.label, row.value])).toEqual([
      ["Nombre", "Ana"],
      ["Color", "Azul"],
      ["Temas", "Código"],
    ]);
    expect(sections[1].rows).toEqual([
      {
        fieldId: "notes",
        label: "Notas",
        type: "textarea",
        value: "Hola",
      },
    ]);
  });
});

describe("buildCsvColumns", () => {
  it("usa la union de campos y desambigua etiquetas repetidas", () => {
    const first = makeSchema(["Email", "Notas"]);
    const second = formSchema.parse({
      schemaVersion: 1,
      title: "Otra version",
      pages: [
        {
          id: "p1",
          title: "Datos",
          fields: [
            { id: "email", type: "email", label: "Email" },
            { id: "extra", type: "text", label: "ID" },
          ],
        },
      ],
    });

    expect(buildCsvColumns([first, second]).map((column) => column.label)).toEqual([
      "Email",
      "Color",
      "Temas",
      "Notas",
      "Email (2)",
      "ID (2)",
    ]);
  });
});

describe("buildFallbackSchema", () => {
  it("genera un esquema válido con los IDs de las respuestas", () => {
    const fallback = buildFallbackSchema({ name: "Ana", topics: ["code"] });

    expect(formSchema.safeParse(fallback).success).toBe(true);
    expect(fallback.pages[0].fields.map((field) => field.label)).toEqual([
      "name",
      "topics",
    ]);
  });
});

describe("escapeCsvCell", () => {
  it("escapa comillas, comas y saltos de linea", () => {
    expect(escapeCsvCell("simple")).toBe("simple");
    expect(escapeCsvCell('Ana "La Jefa"')).toBe('"Ana ""La Jefa"""');
    expect(escapeCsvCell("uno, dos")).toBe('"uno, dos"');
    expect(escapeCsvCell("linea 1\nlinea 2")).toBe('"linea 1\nlinea 2"');
  });

  it("neutraliza valores que Excel interpretaria como formulas", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+34 600 000 000")).toBe("'+34 600 000 000");
    expect(escapeCsvCell("-5")).toBe("'-5");
    expect(escapeCsvCell("@cmd")).toBe("'@cmd");
  });
});

describe("buildResponsesCsv", () => {
  it("genera cabeceras y filas derivadas de cada version", () => {
    const schema = makeSchema([]);
    const csv = buildResponsesCsv([
      {
        id: "r1",
        submittedAt: new Date("2026-12-13T10:30:00.000Z"),
        version: 3,
        schema,
        answers: { name: "Ana, la jefa", color: "blue", topics: ["code"] },
      },
    ]);
    const [headers, row] = csv.split("\r\n");

    expect(headers).toBe(
      "ID,Enviado el,Versión,Nombre,Color,Temas,Notas",
    );
    expect(row).toBe(
      'r1,2026-12-13T10:30:00.000Z,v3,"Ana, la jefa",Azul,Código,',
    );
  });
});
