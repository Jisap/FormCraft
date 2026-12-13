import { prisma } from "@/lib/prisma";
import { formSchema } from "@/lib/validations/form-schema";

import {
  RESPONSE_PAGE_SIZE,
  buildResponseWhere,
  type ResponsesSearch,
} from "./filters";
import { buildResponsePreview } from "./lib";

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

/**
 * Formularios y versiones que tienen al menos una respuesta, para los
 * selectores de filtros.
 */
export async function getResponseFilterOptions(
  userId: string,
): Promise<ResponseFormOption[]> {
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

  return forms.map((form) => {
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
  });
}

export type ResponseFilterOptions = {
  forms: ResponseFormOption[];
};
