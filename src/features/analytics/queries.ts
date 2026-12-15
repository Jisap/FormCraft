import { prisma } from "@/lib/prisma";

export type FormVisitStats = {
  formId: string;
  visits: number;
  responses: number;
  /** Porcentaje: `responses / visits * 100`. Cero si no hay visitas. */
  conversion: number;
};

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
