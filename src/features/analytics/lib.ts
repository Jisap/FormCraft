import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";

export type VisitMetadata = {
  referrer?: string | null;
  userAgent?: string | null;
  ip?: string | null;
};

/**
 * Nombre de la cookie que marca una visita reciente a un formulario. Se usa
 * para no contar recargas de la misma página como visitas nuevas de usuario
 * único (ventana de 1 hora).
 */
export function visitCookieName(formId: string): string {
  return `fc_visit:${formId}`;
}

/**
 * Devuelve `true` si ya existe una cookie de visita reciente para el formulario,
 * es decir, si la carga actual es una recarga y no debe contarse de nuevo.
 */
export function isDuplicateVisit(
  cookieStore: { get(name: string): { value: string } | undefined },
  formId: string,
): boolean {
  return Boolean(cookieStore.get(visitCookieName(formId))?.value);
}

/**
 * Registra una visita a un formulario publicado en la tabla `FormVisit`.
 * Devuelve el identificador de la visita creada.
 */
export async function trackVisit({
  formId,
  formVersionId,
  metadata,
}: {
  formId: string;
  formVersionId?: string | null;
  metadata?: VisitMetadata | null;
}): Promise<{ id: string }> {
  const visit = await prisma.formVisit.create({
    data: {
      formId,
      formVersionId: formVersionId ?? null,
      metadata: (metadata ?? null) as unknown as Prisma.InputJsonValue,
    },
    select: { id: true },
  });
  return visit;
}
