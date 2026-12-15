import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { getFormVisitStats, getVisitsByDay } from "@/features/analytics/queries";
import { LineChartVisits, StatCard } from "@/features/analytics/components";
import { Activity, Inbox, TrendingUp } from "lucide-react";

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
    select: { id: true, title: true, slug: true, status: true },
  });

  if (!form) {
    notFound();
  }

  const [stats, visitsByDay] = await Promise.all([
    getFormVisitStats(formId),
    getVisitsByDay(formId),
  ]);

  const series = visitsByDay.map((d) => ({ label: d.label, value: d.visits }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Estadísticas: ${form.title}`}
        description={`Visitas, respuestas y conversión de ${form.slug}.`}
        actions={
          <a href={`/f/${form.slug}`} target="_blank" rel="noopener noreferrer">
            Ver formulario público
          </a>
        }
      />

      <section aria-label="Resumen del formulario" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          value={stats.visits}
          label="Visitas"
          description="A la URL pública"
          icon={Activity}
        />
        <StatCard
          value={stats.responses}
          label="Respuestas"
          description="Recibidas en total"
          icon={Inbox}
        />
        <StatCard
          value={`${stats.conversion}%`}
          label="Conversión"
          description="Respuestas sobre visitas"
          icon={TrendingUp}
        />
      </section>

      <section className="flex-1">
        <LineChartVisits
          data={series}
          label="Visitas por día"
          height={260}
        />
      </section>
    </div>
  );
}
