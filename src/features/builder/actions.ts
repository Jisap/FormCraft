"use server";

import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { formSchema } from "@/lib/validations/form-schema";
import type { ActionResult } from "@/features/dashboard/types";

const NOT_FOUND_ERROR = "Formulario no encontrado.";
const GENERIC_ERROR = "No se pudo guardar el formulario.";

export async function saveDraftSchema(input: unknown): Promise<ActionResult> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Datos no válidos." };
  }

  const { formId, schema } = input as { formId?: unknown; schema?: unknown };
  if (typeof formId !== "string" || !formId) {
    return { ok: false, error: NOT_FOUND_ERROR };
  }

  const parsed = formSchema.safeParse(schema);
  if (!parsed.success) {
    return { ok: false, error: "El esquema del formulario no es válido." };
  }

  const { user } = await requireSession();

  try {
    const result = await prisma.form.updateMany({
      where: { id: formId, ownerId: user.id },
      data: { draftSchema: parsed.data as unknown as Prisma.InputJsonValue },
    });

    if (result.count === 0) {
      return { ok: false, error: NOT_FOUND_ERROR };
    }
  } catch (error) {
    console.error("saveDraftSchema failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }

  revalidatePath("/forms");
  revalidatePath("/dashboard");
  revalidatePath(`/editor/${formId}`);
  return { ok: true, data: undefined };
}
