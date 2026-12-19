"use server";

import { headers } from "next/headers";

import { Prisma } from "@/generated/prisma/client";
import { rateLimit } from "@/lib/rate-limit";
import { dispatchFormWebhook } from "@/features/publication/webhook";
import { notifyNewResponse } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { buildFormResponseSchema } from "@/lib/validations/form-response";
import { formSchema } from "@/lib/validations/form-schema";

const MAX_PAYLOAD_BYTES = 256_000;
const SUBMIT_RATE_LIMIT = 10; // peticiones por ventana
const SUBMIT_RATE_WINDOW_MS = 60_000; // 1 minuto

export type SubmitFormResponseResult =
  | { ok: true }
  | { ok: false; error: string };

const UNAVAILABLE_ERROR =
  "Este formulario no está disponible. Puede que ya no esté publicado.";
const INVALID_ERROR = "Revisa las respuestas e inténtalo de nuevo.";
const GENERIC_ERROR = "No se pudo enviar el formulario. Inténtalo más tarde.";
const RATE_LIMIT_ERROR =
  "Demasiados intentos. Espera un momento y vuelve a intentarlo.";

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

  // Rate limiting por IP para proteger el formulario público de envíos masivos.
  const headersList = await headers();
  const forwardedFor = headersList.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "anonymous";
  const limited = rateLimit({
    key: `form:submit:${ip}`,
    limit: SUBMIT_RATE_LIMIT,
    windowMs: SUBMIT_RATE_WINDOW_MS,
  });
  if (!limited.allowed) {
    return { ok: false, error: RATE_LIMIT_ERROR };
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
        title: true,
        owner: { select: { email: true } },
        publishedVersion: {
          select: { id: true, schema: true },
        },
        webhookEnabled: true,
        webhookUrl: true,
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

    if (form.webhookEnabled && form.webhookUrl) {
      void dispatchFormWebhook(form.id, form.webhookUrl, {
        event: "form.response.created",
        formId: form.id,
        slug,
        formVersionId: form.publishedVersion.id,
        submittedAt: new Date().toISOString(),
        answers: parsedAnswers.data,
      });
    }

    if (form.owner?.email) {
      void notifyNewResponse({
        to: form.owner.email,
        formTitle: form.title,
        slug,
      });
    }

    return { ok: true };
  } catch (error) {
    console.error("submitFormResponse failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
