"use server";

import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { formSchema } from "@/lib/validations/form-schema";
import { parseSchemaVersion } from "@/features/builder/version";

const NOT_FOUND_ERROR = "Formulario no encontrado.";
const GENERIC_ERROR = "No se pudo guardar el formulario.";
const CONFLICT_ERROR =
  "El borrador se ha modificado en otra pestaña o dispositivo. Recarga la página para continuar.";

export type SaveDraftResult =
  | { ok: true; data: { version: string } }
  | { ok: false; error: string; conflict: boolean };

/**
 * Guarda el borrador solo si la versión enviada coincide con el `updatedAt`
 * actual. Así dos pestañas (o el dashboard) no se pisan silenciosamente.
 */
export async function saveDraftSchema(input: unknown): Promise<SaveDraftResult> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Datos no válidos.", conflict: false };
  }

  const { formId, schema, version } = input as {
    formId?: unknown;
    schema?: unknown;
    version?: unknown;
  };
  if (typeof formId !== "string" || !formId) {
    return { ok: false, error: NOT_FOUND_ERROR, conflict: false };
  }

  const expectedVersion = parseSchemaVersion(version);
  if (!expectedVersion) {
    return {
      ok: false,
      error: "Falta la versión del borrador.",
      conflict: false,
    };
  }

  const parsed = formSchema.safeParse(schema);
  if (!parsed.success) {
    return {
      ok: false,
      error: "El esquema del formulario no es válido.",
      conflict: false,
    };
  }

  const { user } = await requireSession();

  try {
    const result = await prisma.form.updateMany({
      where: {
        id: formId,
        ownerId: user.id,
        updatedAt: expectedVersion,
      },
      data: { draftSchema: parsed.data as unknown as Prisma.InputJsonValue },
    });

    if (result.count === 0) {
      const exists = await prisma.form.findFirst({
        where: { id: formId, ownerId: user.id },
        select: { id: true },
      });

      if (!exists) {
        return { ok: false, error: NOT_FOUND_ERROR, conflict: false };
      }

      return { ok: false, error: CONFLICT_ERROR, conflict: true };
    }

    const saved = await prisma.form.findFirst({
      where: { id: formId, ownerId: user.id },
      select: { updatedAt: true },
    });

    if (!saved) {
      return { ok: false, error: NOT_FOUND_ERROR, conflict: false };
    }

    revalidatePath("/forms");
    revalidatePath("/dashboard");
    revalidatePath(`/editor/${formId}`);
    return { ok: true, data: { version: saved.updatedAt.toISOString() } };
  } catch (error) {
    console.error("saveDraftSchema failed", error);
    return { ok: false, error: GENERIC_ERROR, conflict: false };
  }
}
