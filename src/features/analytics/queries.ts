import { prisma } from "@/lib/prisma";

export type FormVisitStats = {
  formId: string;
  visits: number;
  responses: number;
  /** Porcentaje: `responses / visits * 100`. Cero si no hay visitas. */
  conversion: number;
};

export type VisitByDay = {
  date: string;
  /** Etiqueta ya formateada para el eje X del gráfico (ej. "15 dic"). */
  label: string;
  visits: number;
};

function formatDateKey(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  });
}

/**
 * Estadísticas de un formulario: visitas registradas, respuestas recibidas y
 * tasa de conversión.
 */
export async function getFormVisitStats(
  formId: string,
): Promise<FormVisitStats> {
  const [visits, responses] = await Promise.all([
    prisma.formVisit.count({ where: { formId } }),
    prisma.formResponse.count({ where: { formId } }),
  ]);

  const conversion = visits > 0 ? (responses / visits) * 100 : 0;

  return {
    formId,
    visits,
    responses,
    conversion: Math.round(conversion * 100) / 100,
  };
}

/**
 * Visitas agrupadas por día de los últimos `days` días, listas para un gráfico
 * de líneas. Cada día aparece aunque tenga cero visitas.
 */
export async function getVisitsByDay(
  formId: string,
  days = 30,
): Promise<VisitByDay[]> {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);

  const visits = await prisma.formVisit.findMany({
    where: {
      formId,
      visitedAt: { gte: from },
    },
    select: { visitedAt: true },
    orderBy: { visitedAt: "asc" },
  });

  const byDay = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    d.setHours(0, 0, 0, 0);
    byDay.set(d.toISOString().slice(0, 10), 0);
  }

  for (const visit of visits) {
    const day = visit.visitedAt.toISOString().slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }

  return Array.from(byDay.entries()).map(([date, visits]) => ({
    date,
    label: formatDateKey(date),
    visits,
  }));
}
