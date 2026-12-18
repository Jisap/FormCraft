"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type LineChartDatum = {
  label: string;
  value: number;
};

type LineChartVisitsProps = {
  data: LineChartDatum[];
  /** Etiqueta accesible y del eje Y. */
  label?: string;
  height?: number;
};

/**
 * Gráfico de línea reutilizado para series temporales (ej. visitas por día).
 * Incluye etiquetas accesibles (`aria-label`/`role="img"`) y ejes con título.
 */
export function LineChartVisits({
  data,
  label = "Valor",
  height = 240,
}: LineChartVisitsProps) {
  return (
    <div className="w-full" role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, bottom: 40, left: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="label"
            className="text-xs text-muted-foreground"
            tick={{ fill: "var(--muted-foreground)" }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            className="text-xs text-muted-foreground"
            tick={{ fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            label={{
              value: label,
              angle: -90,
              position: "insideLeft",
              fill: "var(--muted-foreground)",
            }}
          />
          <Tooltip
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "0.75rem",
              color: "var(--popover-foreground)",
              boxShadow: "0 12px 30px -12px oklch(0.2 0.02 285 / 25%)",
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: "var(--chart-1)" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
