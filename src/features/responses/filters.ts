export const RESPONSE_PAGE_SIZE = 20;

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export type ResponseFilters = {
  formId?: string;
  versionId?: string;
  /** Fecha inicial inclusive en formato `YYYY-MM-DD` (UTC). */
  from?: string;
  /** Fecha final inclusive en formato `YYYY-MM-DD` (UTC). */
  to?: string;
  /** Término de texto buscado dentro del contenido de las respuestas. */
  search?: string;
};

export type ResponsesSearch = ResponseFilters & {
  page: number;
};

export type ResponseWhere = {
  form: { ownerId: string };
  formId?: string;
  formVersionId?: string;
  submittedAt?: { gte?: Date; lte?: Date };
  answers?: { string_contains?: string };
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function readParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function readId(value: string | string[] | undefined): string | undefined {
  const id = readParam(value);
  return id && ID_PATTERN.test(id) ? id : undefined;
}

export function isValidResponseDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function readDate(value: string | string[] | undefined): string | undefined {
  const date = readParam(value);
  return date && isValidResponseDate(date) ? date : undefined;
}

export function parseResponsesSearch(
  params: RawSearchParams = {},
): ResponsesSearch {
  const rawPage = Number.parseInt(readParam(params.page) ?? "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  let from = readDate(params.from);
  let to = readDate(params.to);

  if (from && to && from > to) {
    [from, to] = [to, from];
  }

  return {
    page,
    formId: readId(params.formId),
    versionId: readId(params.versionId),
    from,
    to,
    search: readParam(params.search),
  };
}

export function hasActiveResponseFilters(filters: ResponseFilters): boolean {
  return Boolean(
    filters.formId || filters.versionId || filters.from || filters.to || filters.search,
  );
}

/**
 * Rango UTC usado en Prisma: el día completo, con `to` inclusive.
 */
export function getSubmittedAtRange(
  filters: ResponseFilters,
): { gte?: Date; lte?: Date } {
  const range: { gte?: Date; lte?: Date } = {};

  if (filters.from) {
    range.gte = new Date(`${filters.from}T00:00:00.000Z`);
  }

  if (filters.to) {
    range.lte = new Date(`${filters.to}T23:59:59.999Z`);
  }

  return range;
}

/**
 * Filtro base de respuestas: solo las de formularios propiedad del usuario.
 * Los filtros opcionales acotan por formulario, versión y fecha de envío.
 */
export function buildResponseWhere(
  userId: string,
  filters: ResponseFilters,
): ResponseWhere {
  const where: ResponseWhere = { form: { ownerId: userId } };

  if (filters.formId) {
    where.formId = filters.formId;
  }

  if (filters.versionId) {
    where.formVersionId = filters.versionId;
  }

  const range = getSubmittedAtRange(filters);
  if (range.gte || range.lte) {
    where.submittedAt = range;
  }

  if (filters.search) {
    where.answers = { string_contains: filters.search };
  }

  return where;
}

export function buildResponsesHref(
  search: Partial<ResponsesSearch>,
  overrides: Partial<ResponsesSearch> = {},
): string {
  const merged = { ...search, ...overrides };
  const params = new URLSearchParams();

  if (merged.formId) params.set("formId", merged.formId);
  if (merged.versionId) params.set("versionId", merged.versionId);
  if (merged.from) params.set("from", merged.from);
  if (merged.to) params.set("to", merged.to);
  if (merged.search) params.set("search", merged.search);
  if (merged.page && merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query ? `/responses?${query}` : "/responses";
}

export function buildResponseDetailHref(responseId: string): string {
  return `/responses/${encodeURIComponent(responseId)}`;
}

export function buildResponseExportHref(
  formId: string,
  filters: ResponseFilters,
): string {
  const params = new URLSearchParams();

  if (filters.versionId) params.set("versionId", filters.versionId);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);

  const query = params.toString();
  const base = `/api/forms/${encodeURIComponent(formId)}/responses/export`;

  return query ? `${base}?${query}` : base;
}

export function buildResponseExportFileName(slug: string): string {
  const safe = slug
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${safe || "formulario"}-respuestas.csv`;
}
