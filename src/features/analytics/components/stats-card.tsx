import type { ComponentType } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type StatCardProps = {
  value: string | number;
  label: string;
  description?: string;
  icon?: ComponentType<{ className?: string }>;
  /** Color de acento para el chip del icono. */
  accent?: "brand" | "cyan" | "green" | "amber" | "pink";
};

const ACCENT_STYLES: Record<
  NonNullable<StatCardProps["accent"]>,
  string
> = {
  brand: "bg-primary/10 text-primary ring-primary/15",
  cyan: "bg-chart-2/12 text-chart-2 ring-chart-2/20",
  green: "bg-success/12 text-success ring-success/20",
  amber: "bg-chart-4/15 text-chart-4 ring-chart-4/20",
  pink: "bg-chart-5/12 text-chart-5 ring-chart-5/20",
};

/**
 * Tarjeta de métrica reutilizable. Muestra un valor grande, una etiqueta y una
 * descripción opcional con icono en un chip con color de acento.
 * Accesible por defecto mediante el título de la tarjeta.
 */
export function StatCard({
  value,
  label,
  description,
  icon: Icon,
  accent = "brand",
}: StatCardProps) {
  return (
    <Card className="card-hover surface-glow gap-3">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardDescription>{label}</CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums tracking-tight">
            {value}
          </CardTitle>
        </div>
        {Icon ? (
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ${ACCENT_STYLES[accent]}`}
          >
            <Icon className="size-4" />
          </span>
        ) : null}
      </CardHeader>
      {description ? (
        <CardContent className="text-xs text-muted-foreground">
          {description}
        </CardContent>
      ) : null}
    </Card>
  );
}
