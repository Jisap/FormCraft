import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  FileText,
  Inbox,
  PenLine,
  Send,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/features/analytics/components/stats-card";
import { formatDate } from "@/features/dashboard/lib";
import { getDashboardData } from "@/features/dashboard/queries";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Panel",
};

const ENTER_DELAY = [
  "animate-enter",
  "animate-enter-delay-1",
  "animate-enter-delay-2",
];

const STAT_CARDS = [
  {
    key: "forms" as const,
    label: "Formularios",
    icon: FileText,
    description: "En tu cuenta",
    accent: "brand" as const,
  },
  {
    key: "published" as const,
    label: "Publicados",
    icon: Send,
    description: "Visibles al público",
    accent: "green" as const,
  },
  {
    key: "drafts" as const,
    label: "Borradores",
    icon: PenLine,
    description: "En edición",
    accent: "amber" as const,
  },
  {
    key: "responses" as const,
    label: "Respuestas",
    icon: Inbox,
    description: "Recibidas en total",
    accent: "cyan" as const,
  },
  {
    key: "visits" as const,
    label: "Visitas",
    icon: Activity,
    description: "A la URL pública",
    accent: "pink" as const,
  },
  {
    key: "conversion" as const,
    label: "Conversión",
    icon: TrendingUp,
    description: "Respuestas sobre visitas",
    accent: "brand" as const,
  },
];

export default async function DashboardPage() {
  const { user } = await requireSession();
  const data = await getDashboardData(user.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="animate-enter">
        <PageHeader
          title={`Hola, ${user.name}`}
          description="Este es el resumen de tus formularios."
          actions={
            <>
              <Button variant="outline" asChild>
                <Link href="/responses">
                  <Inbox className="size-4" />
                  Ver respuestas
                </Link>
              </Button>
              <Button asChild>
                <Link href="/forms">Gestionar formularios</Link>
              </Button>
            </>
          }
        />
      </div>

      <section
        aria-label="Resumen"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        {STAT_CARDS.map((stat, index) => {
          const Icon = stat.icon;
          const value = data.totals[stat.key];

          return (
            <div
              key={stat.key}
              className={ENTER_DELAY[Math.min(index, 2)]}
            >
              <StatCard
                value={stat.key === "conversion" ? `${value}%` : value}
                label={stat.label}
                description={stat.description}
                icon={Icon}
                accent={stat.accent}
              />
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-3 animate-enter-delay-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">
            Actividad reciente
          </h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/forms">
              Ver todos
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {data.recentForms.length === 0 ? (
          <div className="surface-glow flex flex-col items-center gap-3 rounded-xl border bg-card py-10 text-center text-card-foreground">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
              <FileText className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-medium">Todavía no hay formularios</p>
              <p className="text-sm text-muted-foreground">
                Crea tu primer formulario para empezar.
              </p>
            </div>
            <Button asChild>
              <Link href="/forms">Crear formulario</Link>
            </Button>
          </div>
        ) : (
          <div className="surface-glow overflow-hidden rounded-xl border bg-card text-card-foreground">
            <ul className="divide-y divide-border/70">
              {data.recentForms.map((form) => {
                const status = FORM_STATUS_META[form.status];

                return (
                  <li
                    key={form.id}
                    className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{form.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        <Link
                          href={`/responses?formId=${encodeURIComponent(form.id)}`}
                          className="hover:text-primary hover:underline focus-visible:underline focus-visible:outline-none"
                        >
                          {form.responseCount} respuesta
                          {form.responseCount === 1 ? "" : "s"}
                        </Link>{" "}
                        · Actualizado el {formatDate(form.updatedAt)}
                      </p>
                    </div>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
