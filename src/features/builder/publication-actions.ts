"use server";

import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { formSchema } from "@/lib/validations/form-schema";
import { hasAnswerableFields } from "@/features/builder/publication";
import { parseSchemaVersion } from "@/features/builder/version";

const NOT_FOUND_ERROR = "Formulario no encontrado.";
const GENERIC_ERROR = "No se pudo publicar el formulario.";
const CONFLICT_ERROR =
  "El borrador se ha modificado en otra pestaña o dispositivo. Recarga la página para continuar.";
const NO_FIELDS_ERROR =
  "Añade al menos un campo respondible antes de publicar.";

export type PublishFormResult =
  | {
      ok: true;
      data: { formVersion: number; slug: string; updatedAt: string };
    }
  | { ok: false; error: string; conflict: boolean };

function revalidateForm(formId: string, slug: string) {
  revalidatePath("/forms");
  revalidatePath("/dashboard");
  revalidatePath(`/editor/${formId}`);
  revalidatePath(`/f/${slug}`);
}

/**
 * Publica una nueva versión inmutable con el borrador actual.
 *
 * El cliente envía el esquema junto con la versión optimista (`Form.updatedAt`)
 * para no publicar cambios silenciosamente desactualizados. La versión se crea
 * y se enlaza en la misma transacción.
 */
export async function publishForm(input: unknown): Promise<PublishFormResult> {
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

  if (!hasAnswerableFields(parsed.data)) {
    return { ok: false, error: NO_FIELDS_ERROR, conflict: false };
  }

  const { user } = await requireSession();

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const form = await tx.form.findFirst({
        where: { id: formId, ownerId: user.id },
        select: { slug: true },
      });

      if (!form) {
        return { kind: "notFound" } as const;
      }

      const updated = await tx.form.updateMany({
        where: { id: formId, ownerId: user.id, updatedAt: expectedVersion },
        data: {
          draftSchema: parsed.data as unknown as Prisma.InputJsonValue,
          status: "PUBLISHED",
        },
      });

      if (updated.count === 0) {
        return { kind: "conflict" } as const;
      }

      const last = await tx.formVersion.findFirst({
        where: { formId },
        orderBy: { version: "desc" },
        select: { version: true },
      });
      const formVersion = (last?.version ?? 0) + 1;

      const created = await tx.formVersion.create({
        data: {
          formId,
          version: formVersion,
          schema: parsed.data as unknown as Prisma.InputJsonValue,
        },
        select: { id: true },
      });

      const saved = await tx.form.update({
        where: { id: formId },
        data: { publishedVersionId: created.id },
        select: { updatedAt: true },
      });

      return {
        kind: "ok",
        formVersion,
        slug: form.slug,
        updatedAt: saved.updatedAt.toISOString(),
      } as const;
    });

    if (outcome.kind === "notFound") {
      return { ok: false, error: NOT_FOUND_ERROR, conflict: false };
    }
    if (outcome.kind === "conflict") {
      return { ok: false, error: CONFLICT_ERROR, conflict: true };
    }

    revalidateForm(formId, outcome.slug);
    return {
      ok: true,
      data: {
        formVersion: outcome.formVersion,
        slug: outcome.slug,
        updatedAt: outcome.updatedAt,
      },
    };
  } catch (error) {
    console.error("publishForm failed", error);
    return { ok: false, error: GENERIC_ERROR, conflict: false };
  }
}

export type UnpublishFormResult =
  | { ok: true; data: { slug: string } }
  | { ok: false; error: string };

/**
 * Retira el formulario del público. Conserva las versiones y respuestas ya
 * creadas; solo limpia el enlace publicado.
 */
export async function unpublishForm(input: unknown): Promise<UnpublishFormResult> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Datos no válidos." };
  }

  const { formId } = input as { formId?: unknown };
  if (typeof formId !== "string" || !formId) {
    return { ok: false, error: NOT_FOUND_ERROR };
  }

  const { user } = await requireSession();

  try {
    const form = await prisma.form.findFirst({
      where: { id: formId, ownerId: user.id },
      select: { slug: true },
    });

    if (!form) {
      return { ok: false, error: NOT_FOUND_ERROR };
    }

    await prisma.form.updateMany({
      where: { id: formId, ownerId: user.id },
      data: { status: "DRAFT", publishedVersionId: null },
    });

    revalidateForm(formId, form.slug);
    return { ok: true, data: { slug: form.slug } };
  } catch (error) {
    console.error("unpublishForm failed", error);
    return { ok: false, error: "No se pudo despublicar el formulario." };
  }
}
