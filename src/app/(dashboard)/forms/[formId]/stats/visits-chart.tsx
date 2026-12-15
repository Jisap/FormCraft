"use client";

import { LineChartVisits } from "@/features/analytics/components";

type VisitsChartProps = {
  data: { label: string; value: number }[];
};

/**
 * Componente cliente que renderiza el gráfico de visitas. Se importa de forma
 * dinámica con `ssr: false` desde la página de estadísticas para que Recharts
 * solo se evalúe en el navegador (evita problemas de SSR con `createContext`).
 */
export function VisitsChart({ data }: VisitsChartProps) {
  return <LineChartVisits data={data} label="Visitas por día" height={260} />;
}
