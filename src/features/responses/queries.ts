import { prisma } from "@/lib/prisma";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

import {
  RESPONSE_PAGE_SIZE,
  buildResponseWhere,
  type ResponseFilters,
  type ResponsesSearch,
} from "./filters";
import {
  buildFallbackSchema,
  buildResponsePreview,
  readAnswers,
  type ResponseCsvRow,
} from "./lib";

export type ResponseListItem = {
  id: string;
  formId: string;
  formTitle: string;
  formSlug: string;
  formVersionId: string;
  version: number;
  submittedAt: string;
  preview: string;
};

export type ResponsesPage = {
  items: ResponseListItem[];
  total: number;
  page: number;
  pageCount: number;
};

export type ResponseVersionOption = {
  id: string;
  version: number;
  publishedAt: string;
  responseCount: number;
};

export type ResponseFormOption = {
  id: string;
  title: string;
  slug: string;
  responseCount: number;
  versions: ResponseVersionOption[];
};

const INVALID_SCHEMA_PREVIEW = "No se pudo leer el esquema de esta versión";

export async function getResponsesForUser(
  userId: string,
  search: ResponsesSearch,
): Promise<ResponsesPage> {
  const where = buildResponseWhere(userId, search);
  const total = await prisma.formResponse.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / RESPONSE_PAGE_SIZE));
  const page = Math.min(search.page, pageCount);

  const rows = await prisma.formResponse.findMany({
    where,
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * RESPONSE_PAGE_SIZE,
    take: RESPONSE_PAGE_SIZE,
    select: {
      id: true,
      formId: true,
      formVersionId: true,
      answers: true,
      submittedAt: true,
      form: { select: { title: true, slug: true } },
      formVersion: { select: { version: true, schema: true } },
    },
  });

  return {
    total,
    page,
    pageCount,
    items: rows.map((row) => {
      const parsed = formSchema.safeParse(row.formVersion.schema);

      return {
        id: row.id,
        formId: row.formId,
        formTitle: row.form.title,
        formSlug: row.form.slug,
        formVersionId: row.formVersionId,
        version: row.formVersion.version,
        submittedAt: row.submittedAt.toISOString(),
        preview: parsed.success
          ? buildResponsePreview(parsed.data, row.answers)
          : INVALID_SCHEMA_PREVIEW,
      };
    }),
  };
}

export type ResponseDetail = {
  id: string;
  submittedAt: string;
  answers: Record<string, unknown>;
  metadata: Record<string, unknown> | null;
  form: {
    id: string;
    title: string;
    slug: string;
  };
  version: {
    id: string;
    version: number;
    publishedAt: string;
  };
  /** `null` si el JSON guardado en la versión no es válido. */
  schema: FormSchema | null;
};

async function findResponseForUser(
  userId: string,
  responseId: string,
): Promise<ResponseDetail | null> {
  const row = await prisma.formResponse.findFirst({
    where: { id: responseId, form: { ownerId: userId } },
    select: {
      id: true,
      submittedAt: true,
      answers: true,
      metadata: true,
      form: { select: { id: true, title: true, slug: true } },
      formVersion: {
        select: { id: true, version: true, publishedAt: true, schema: true },
      },
    },
  });

  if (!row) {
    return null;
  }

  const parsed = formSchema.safeParse(row.formVersion.schema);

  return {
    id: row.id,
    submittedAt: row.submittedAt.toISOString(),
    answers: readAnswers(row.answers),
    metadata: readAnswers(row.metadata),
    form: row.form,
    version: {
      id: row.formVersion.id,
      version: row.formVersion.version,
      publishedAt: row.formVersion.publishedAt.toISOString(),
    },
    schema: parsed.success ? parsed.data : null,
  };
}

/**
 * Detalle de una respuesta. La consulta incluye `ownerId` para que un usuario
 * no pueda leer respuestas de formularios ajenos.
 */
export async function getResponseForUser(
  userId: string,
  responseId: string,
): Promise<ResponseDetail | null> {
  return findResponseForUser(userId, responseId);
}

export type ResponseFilterOptions = {
  forms: ResponseFormOption[];
};

export type ResponseCsvData = {
  form: {
    id: string;
    title: string;
    slug: string;
  };
  total: number;
  rows: ResponseCsvRow[];
};

/**
 * Respuestas de un formulario para exportar. Devuelve `null` si el formulario
 * no existe o no pertenece al usuario.
 */
export async function getResponsesForCsv(
  userId: string,
  formId: string,
  filters: ResponseFilters,
): Promise<ResponseCsvData | null> {
  const form = await prisma.form.findFirst({
    where: { id: formId, ownerId: userId },
    select: { id: true, title: true, slug: true },
  });

  if (!form) {
    return null;
  }

  const rows = await prisma.formResponse.findMany({
    where: buildResponseWhere(userId, { ...filters, formId }),
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      answers: true,
      submittedAt: true,
      formVersion: { select: { version: true, schema: true } },
    },
  });

  return {
    form,
    total: rows.length,
    rows: rows.map((row) => {
      const parsed = formSchema.safeParse(row.formVersion.schema);

      return {
        id: row.id,
        submittedAt: row.submittedAt,
        version: row.formVersion.version,
        schema: parsed.success
          ? parsed.data
          : buildFallbackSchema(row.answers),
        answers: row.answers,
      };
    }),
  };
}

/**
 * Formularios y versiones que tienen al menos una respuesta, para los
 * selectores de filtros.
 */
export async function getResponseFilterOptions(
  userId: string,
): Promise<ResponseFilterOptions> {
  const forms = await prisma.form.findMany({
    where: { ownerId: userId, responses: { some: {} } },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      versions: {
        orderBy: { version: "desc" },
        select: {
          id: true,
          version: true,
          publishedAt: true,
          _count: { select: { responses: true } },
        },
      },
    },
  });

  return {
    forms: forms.map((form) => {
      const versions = form.versions
        .filter((version) => version._count.responses > 0)
        .map((version) => ({
          id: version.id,
          version: version.version,
          publishedAt: version.publishedAt.toISOString(),
          responseCount: version._count.responses,
        }));

      return {
        id: form.id,
        title: form.title,
        slug: form.slug,
        responseCount: versions.reduce(
          (total, version) => total + version.responseCount,
          0,
        ),
        versions,
      };
    }),
  };
}
