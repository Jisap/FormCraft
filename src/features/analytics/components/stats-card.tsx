import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type StatCardProps = {
  value: string | number;
  label: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
};

/**
 * Tarjeta de métrica reutilizable. Muestra un valor grande, una etiqueta y una
 * descripción opcional con icono. Accesible por defecto mediante el título de
 * la tarjeta.
 */
export function StatCard({
  value,
  label,
  description,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      {description && (
        <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
          {Icon ? <Icon className="size-3.5" /> : null}
          {description}
        </CardContent>
      )}
    </Card>
  );
}
