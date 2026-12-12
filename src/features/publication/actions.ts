"use server";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { buildFormResponseSchema } from "@/lib/validations/form-response";
import { formSchema } from "@/lib/validations/form-schema";

const MAX_PAYLOAD_BYTES = 256_000;

export type SubmitFormResponseResult =
  | { ok: true }
  | { ok: false; error: string };

const UNAVAILABLE_ERROR =
  "Este formulario no está disponible. Puede que ya no esté publicado.";
const INVALID_ERROR = "Revisa las respuestas e inténtalo de nuevo.";
const GENERIC_ERROR = "No se pudo enviar el formulario. Inténtalo más tarde.";

/**
 * Guarda una respuesta pública contra la versión publicada actual.
 *
 * El servidor resuelve el formulario y la versión a partir del slug: el cliente
 * nunca elige `formVersionId`. Las respuestas se validan con el mismo esquema
 * Zod que usa el renderer, de modo que el navegador no es la única barrera.
 */
export async function submitFormResponse(
  input: unknown,
): Promise<SubmitFormResponseResult> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: INVALID_ERROR };
  }

  const { slug, answers } = input as { slug?: unknown; answers?: unknown };

  if (typeof slug !== "string" || !slug.trim()) {
    return { ok: false, error: UNAVAILABLE_ERROR };
  }

  if (
    !answers ||
    typeof answers !== "object" ||
    Array.isArray(answers)
  ) {
    return { ok: false, error: INVALID_ERROR };
  }

  try {
    if (JSON.stringify(answers).length > MAX_PAYLOAD_BYTES) {
      return { ok: false, error: INVALID_ERROR };
    }

    const form = await prisma.form.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        publishedVersionId: { not: null },
      },
      select: {
        id: true,
        publishedVersion: {
          select: { id: true, schema: true },
        },
      },
    });

    if (!form?.publishedVersion) {
      return { ok: false, error: UNAVAILABLE_ERROR };
    }

    const parsedSchema = formSchema.safeParse(form.publishedVersion.schema);
    if (!parsedSchema.success) {
      return { ok: false, error: UNAVAILABLE_ERROR };
    }

    const parsedAnswers = buildFormResponseSchema(
      parsedSchema.data,
    ).safeParse(answers);

    if (!parsedAnswers.success) {
      return { ok: false, error: INVALID_ERROR };
    }

    await prisma.formResponse.create({
      data: {
        formId: form.id,
        formVersionId: form.publishedVersion.id,
        answers: parsedAnswers.data as Prisma.InputJsonValue,
      },
    });

    return { ok: true };
  } catch (error) {
    console.error("submitFormResponse failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
