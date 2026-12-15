import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import {
  getFormVisitStats,
  getVisitsByDay,
} from "@/features/analytics/queries";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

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
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl tabular-nums">
              {stats.visits}
            </CardTitle>
            <CardDescription>Visitas</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl tabular-nums">
              {stats.responses}
            </CardTitle>
            <CardDescription>Respuestas</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl tabular-nums">
              {stats.conversion}%
            </CardTitle>
            <CardDescription>Conversión</CardDescription>
          </CardHeader>
        </Card>
      </section>

      <section className="flex-1">
        <Card>
          <CardHeader>
            <CardTitle>Visitas por día</CardTitle>
            <CardDescription>
              Últimos 30 días. Cada punto es un día con al menos una visita.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={visitsByDay}
                  margin={{ top: 20, right: 30, bottom: 40, left: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="label"
                    interval="preserveStartEnd"
                    className="text-xs text-muted-foreground"
                  />
                  <YAxis
                    className="text-xs text-muted-foreground"
                    label={{ value: "Visitas", angle: -90, position: "insideLeft" }}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="visits"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
