"use client";

import { PageHeader } from "@/components/shared/page-header";
import dynamic from "next/dynamic";

import { StatCard } from "@/features/analytics/components";
import { Activity, Inbox, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";

const VisitsChart = dynamic<{ data: { label: string; value: number }[] }>(
  () => import("./visits-chart").then((mod) => mod.VisitsChart),
  {
    ssr: false,
    loading: () => <p className="text-muted-foreground">Cargando gráfico…</p>,
  },
);

type StatsPageClientProps = {
  form: { id: string; title: string; slug: string };
  stats: { visits: number; responses: number; conversion: number };
  series: { label: string; value: number }[];
};

export function StatsPageClient({
  form,
  stats,
  series,
}: StatsPageClientProps) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Estadísticas: ${form.title}`}
        description={`Visitas, respuestas y conversión de ${form.slug}.`}
        actions={
          <Button variant="outline" size="sm" asChild>
            <a
              href={`/f/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver formulario público
            </a>
          </Button>
        }
      />

      <section
        aria-label="Resumen del formulario"
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          value={stats.visits}
          label="Visitas"
          description="A la URL pública"
          icon={Activity}
          accent="pink"
        />
        <StatCard
          value={stats.responses}
          label="Respuestas"
          description="Recibidas en total"
          icon={Inbox}
          accent="cyan"
        />
        <StatCard
          value={`${stats.conversion}%`}
          label="Conversión"
          description="Respuestas sobre visitas"
          icon={TrendingUp}
          accent="green"
        />
      </section>

      <section className="flex-1 rounded-xl border bg-card p-4 text-card-foreground shadow-xs sm:p-5">
        <VisitsChart data={series} />
      </section>
    </div>
  );
}
