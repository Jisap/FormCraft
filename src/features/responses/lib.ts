import {
  FORM_SCHEMA_VERSION,
  formSchema,
  type FormField,
  type FormSchema,
} from "@/lib/validations/form-schema";

/**
 * Utilidades de presentacion de respuestas.
 *
 * Las etiquetas y las columnas se derivan siempre del esquema de la version
 * con la que se envio la respuesta, nunca del borrador actual del formulario.
 */

const PREVIEW_MAX_LENGTH = 160;
const CSV_RESERVED_HEADERS = new Set(["ID", "Enviado el", "Versión"]);

const dateTimeFormatter = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatResponseDateTime(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateTimeFormatter.format(date);
}

export function isLayoutField(type: FormField["type"]): boolean {
  return type === "heading" || type === "info" || type === "divider";
}

export function isAnswerableField(field: FormField): boolean {
  return !isLayoutField(field.type);
}

export type ResponseField = {
  id: string;
  label: string;
  type: FormField["type"];
  pageId: string;
  pageTitle: string;
  options?: FormField["options"];
};

export function listResponseFields(schema: FormSchema): ResponseField[] {
  return schema.pages.flatMap((page) =>
    page.fields.filter(isAnswerableField).map((field) => ({
      id: field.id,
      label: field.label,
      type: field.type,
      pageId: page.id,
      pageTitle: page.title,
      options: field.options,
    })),
  );
}

export function readAnswers(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

function formatPrimitive(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "boolean") {
    return value ? "Sí" : "No";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "bigint") {
    return String(value);
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function formatScalar(
  field: Pick<ResponseField, "options">,
  value: unknown,
): string {
  const formatted = formatPrimitive(value);

  if (typeof value === "string" && field.options?.length) {
    const option = field.options.find((item) => item.value === value);
    if (option) {
      return option.label;
    }
  }

  return formatted;
}

export function formatFieldAnswer(
  field: Pick<ResponseField, "options">,
  value: unknown,
): string {
  if (Array.isArray(value)) {
    return value
      .map((item) => formatScalar(field, item))
      .filter((item) => item.length > 0)
      .join(", ");
  }

  return formatScalar(field, value);
}

export function formatResponseValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value
      .map(formatPrimitive)
      .filter((item) => item.length > 0)
      .join(", ");
  }

  return formatPrimitive(value);
}

export function buildResponsePreview(
  schema: FormSchema,
  answersValue: unknown,
  limit = 2,
): string {
  const answers = readAnswers(answersValue);
  const parts: string[] = [];

  for (const field of listResponseFields(schema)) {
    const value = formatFieldAnswer(field, answers[field.id]);
    if (!value) continue;

    parts.push(`${field.label}: ${value}`);
    if (parts.length >= limit) break;
  }

  if (parts.length === 0) {
    return "Sin respuestas";
  }

  const preview = parts.join(" · ");
  return preview.length > PREVIEW_MAX_LENGTH
    ? `${preview.slice(0, PREVIEW_MAX_LENGTH - 1).trimEnd()}…`
    : preview;
}

export type ResponseSection = {
  pageId: string;
  pageTitle: string;
  rows: Array<{
    fieldId: string;
    label: string;
    type: FormField["type"];
    value: string;
  }>;
};

/**
 * Agrupa las respuestas por pagina, conservando el orden del esquema y las
 * etiquetas de esa version. Los campos de layout no forman parte de la
 * respuesta.
 */
export function buildResponseSections(
  schema: FormSchema,
  answersValue: unknown,
): ResponseSection[] {
  const answers = readAnswers(answersValue);

  return schema.pages
    .map((page) => ({
      pageId: page.id,
      pageTitle: page.title,
      rows: page.fields
        .filter(isAnswerableField)
        .map((field) => ({
          fieldId: field.id,
          label: field.label,
          type: field.type,
          value: formatFieldAnswer(field, answers[field.id]),
        })),
    }))
    .filter((section) => section.rows.length > 0);
}

/**
 * Filas de respaldo cuando el esquema guardado no se puede interpretar. Se
 * muestran los IDs originales para no perder información.
 */
export function buildFallbackAnswerRows(answersValue: unknown) {
  return Object.entries(readAnswers(answersValue)).map(([fieldId, value]) => ({
    fieldId,
    label: fieldId,
    value: formatResponseValue(value),
  }));
}

/**
 * Esquema mínimo para exportar respuestas cuya versión no se puede
 * interpretar. Usa los IDs de las respuestas como etiquetas.
 */
export function buildFallbackSchema(answersValue: unknown): FormSchema {
  const answers = readAnswers(answersValue);

  return formSchema.parse({
    schemaVersion: FORM_SCHEMA_VERSION,
    title: "Respuestas",
    pages: [
      {
        id: "fallback",
        title: "Respuestas",
        fields: Object.keys(answers).map((fieldId) => ({
          id: fieldId,
          type: "text",
          label: fieldId,
        })),
      },
    ],
  });
}

export type ResponseCsvColumn = {
  fieldId: string;
  label: string;
};

function uniqueHeader(label: string, used: Set<string>): string {
  const base = label.trim() || "Campo";
  let candidate = base;
  let suffix = 2;

  while (used.has(candidate) || CSV_RESERVED_HEADERS.has(candidate)) {
    candidate = `${base} (${suffix})`;
    suffix += 1;
  }

  used.add(candidate);
  return candidate;
}

/**
 * Columnas del CSV derivadas de una o varias versiones. Cuando se exportan
 * respuestas de distintas versiones se usa la union de campos por id; la
 * etiqueta procede de la primera version donde aparece cada campo.
 */
export function buildCsvColumns(schemas: FormSchema[]): ResponseCsvColumn[] {
  const columns: ResponseCsvColumn[] = [];
  const seenFields = new Set<string>();
  const usedLabels = new Set<string>();

  for (const schema of schemas) {
    for (const field of listResponseFields(schema)) {
      if (seenFields.has(field.id)) continue;

      seenFields.add(field.id);
      columns.push({
        fieldId: field.id,
        label: uniqueHeader(field.label, usedLabels),
      });
    }
  }

  return columns;
}

const CSV_FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: string): string {
  // Evita que una respuesta publique se interprete como fórmula al abrir el
  // CSV en Excel/Sheets. El apóstrofo fuerza texto sin alterar el valor visible.
  const safeValue = CSV_FORMULA_PREFIX.test(value) ? `'${value}` : value;

  if (/[",\r\n]/.test(safeValue)) {
    return `"${safeValue.replace(/"/g, '""')}"`;
  }

  return safeValue;
}

export type ResponseCsvRow = {
  id: string;
  submittedAt: Date | string;
  version: number;
  schema: FormSchema;
  answers: unknown;
};

function toIsoDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

/**
 * Construye el CSV completo. La primera fila contiene las cabeceras y cada
 * respuesta se resuelve contra el esquema de su propia version.
 */
export function buildResponsesCsv(rows: ResponseCsvRow[]): string {
  const columns = buildCsvColumns(rows.map((row) => row.schema));
  const headers = [
    "ID",
    "Enviado el",
    "Versión",
    ...columns.map((column) => column.label),
  ];

  const body = rows.map((row) => {
    const fields = new Map(
      listResponseFields(row.schema).map((field) => [field.id, field]),
    );
    const answers = readAnswers(row.answers);

    return [
      row.id,
      toIsoDate(row.submittedAt),
      `v${row.version}`,
      ...columns.map((column) => {
        const field = fields.get(column.fieldId);
        return field ? formatFieldAnswer(field, answers[column.fieldId]) : "";
      }),
    ];
  });

  return [headers, ...body]
    .map((cells) => cells.map(escapeCsvCell).join(","))
    .join("\r\n");
}
