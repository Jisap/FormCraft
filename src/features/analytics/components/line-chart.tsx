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
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            className="text-xs text-muted-foreground"
          />
          <YAxis
            className="text-xs text-muted-foreground"
            label={{ value: label, angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="value"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
