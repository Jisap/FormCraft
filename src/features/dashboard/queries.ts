import { prisma } from "@/lib/prisma";

import type { DashboardData, FormSummary } from "./types";

function toFormSummary(form: {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: FormSummary["status"];
  updatedAt: Date;
  _count: { responses: number };
}): FormSummary {
  return {
    id: form.id,
    title: form.title,
    description: form.description,
    slug: form.slug,
    status: form.status,
    updatedAt: form.updatedAt.toISOString(),
    responseCount: form._count.responses,
  };
}

export async function getFormsForUser(userId: string): Promise<FormSummary[]> {
  const forms = await prisma.form.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      slug: true,
      status: true,
      updatedAt: true,
      _count: { select: { responses: true } },
    },
  });

  return forms.map(toFormSummary);
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [forms, published, drafts, responses, visits, recentForms] =
    await Promise.all([
      prisma.form.count({ where: { ownerId: userId } }),
      prisma.form.count({ where: { ownerId: userId, status: "PUBLISHED" } }),
      prisma.form.count({ where: { ownerId: userId, status: "DRAFT" } }),
      prisma.formResponse.count({ where: { form: { ownerId: userId } } }),
      prisma.formVisit.count({ where: { form: { ownerId: userId } } }),
      prisma.form.findMany({
        where: { ownerId: userId },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          description: true,
          slug: true,
          status: true,
          updatedAt: true,
          _count: { select: { responses: true } },
        },
      }),
    ]);

  const conversion = visits > 0 ? Math.round((responses / visits) * 10000) / 100 : 0;

  return {
    totals: { forms, published, drafts, responses, visits, conversion },
    recentForms: recentForms.map(toFormSummary),
  };
}
