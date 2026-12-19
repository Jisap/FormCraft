"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

const webhookInputSchema = z.object({
  formId: z.string().min(1),
  webhookUrl: z
    .string()
    .trim()
    .url("La URL del webhook debe ser válida (https://...).")
    .optional()
    .or(z.literal("")),
  webhookEnabled: z.boolean(),
});

export async function updateFormWebhook(input: unknown) {
  const parsed = webhookInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Datos de webhook no válidos.",
    };
  }

  const { user } = await requireSession();
  const { formId, webhookUrl, webhookEnabled } = parsed.data;

  if (webhookEnabled && !webhookUrl) {
    return {
      ok: false as const,
      error: "Debes indicar una URL para activar el webhook.",
    };
  }

  const updated = await prisma.form.updateMany({
    where: { id: formId, ownerId: user.id },
    data: {
      webhookUrl: webhookUrl || null,
      webhookEnabled,
    },
  });

  if (updated.count === 0) {
    return { ok: false as const, error: "Formulario no encontrado." };
  }

  revalidatePath(`/editor/${formId}`);
  return { ok: true as const };
}
