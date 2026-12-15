import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { getFormVisitStats, getVisitsByDay } from "@/features/analytics/queries";
import { StatsPageClient } from "./stats-page-client";

export const instant = false;

export const metadata: Metadata = {
  title: "Estadísticas",
};

type StatsPageProps = {
  params: Promise<{ formId: string }>;
};

export default async function StatsPage({
  params,
}: StatsPageProps) {
  const { user } = await requireSession();
  const { formId } = await params;

  const form = await prisma.form.findFirst({
    where: { id: formId, ownerId: user.id },
    select: { id: true, title: true, slug: true },
  });

  if (!form) {
    notFound();
  }

  const [stats, visitsByDay] = await Promise.all([
    getFormVisitStats(formId),
    getVisitsByDay(formId),
  ]);

  const series = visitsByDay.map((d) => ({ label: d.label, value: d.visits }));

  return <StatsPageClient form={form} stats={stats} series={series} />;
}
