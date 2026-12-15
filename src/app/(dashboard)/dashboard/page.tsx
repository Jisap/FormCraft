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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { formatDate } from "@/features/dashboard/lib";
import { getDashboardData } from "@/features/dashboard/queries";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Panel",
};

const STAT_CARDS = [
  {
    key: "forms" as const,
    label: "Formularios",
    icon: FileText,
    description: "En tu cuenta",
  },
  {
    key: "published" as const,
    label: "Publicados",
    icon: Send,
    description: "Visibles al público",
  },
  {
    key: "drafts" as const,
    label: "Borradores",
    icon: PenLine,
    description: "En edición",
  },
  {
    key: "responses" as const,
    label: "Respuestas",
    icon: Inbox,
    description: "Recibidas en total",
  },
  {
    key: "visits" as const,
    label: "Visitas",
    icon: Activity,
    description: "A la URL pública",
  },
  {
    key: "conversion" as const,
    label: "Conversión",
    icon: TrendingUp,
    description: "Respuestas sobre visitas",
  },
];

export default async function DashboardPage() {
  const { user } = await requireSession();
  const data = await getDashboardData(user.id);

  return (
    <div className="flex flex-col gap-8">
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

      <section
        aria-label="Resumen"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {STAT_CARDS.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.key}>
              <CardHeader>
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className="text-3xl tabular-nums">
                  {stat.key === "conversion"
                    ? `${data.totals[stat.key]}%`
                    : data.totals[stat.key]}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
                <Icon className="size-3.5" />
                {stat.description}
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="flex flex-col gap-3">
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
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <FileText className="size-8 text-muted-foreground" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Todavía no hay formularios</p>
                <p className="text-sm text-muted-foreground">
                  Crea tu primer formulario para empezar.
                </p>
              </div>
              <Button asChild>
                <Link href="/forms">Crear formulario</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card">
            <ul className="divide-y">
              {data.recentForms.map((form) => {
                const status = FORM_STATUS_META[form.status];

                return (
                  <li
                    key={form.id}
                    className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{form.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        <Link
                          href={`/responses?formId=${encodeURIComponent(form.id)}`}
                          className="hover:text-foreground hover:underline focus-visible:underline focus-visible:outline-none"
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
