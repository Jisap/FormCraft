"use server";

import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

import {
  buildDefaultFormSchema,
  buildDuplicateTitle,
  buildFormSlug,
  updateDraftSchemaTitle,
} from "./lib";
import {
  createFormInputSchema,
  formIdInputSchema,
  renameFormInputSchema,
} from "./schemas";
import type { ActionResult } from "./types";

const GENERIC_ERROR = "Algo salió mal. Inténtalo de nuevo.";
const NOT_FOUND_ERROR = "Formulario no encontrado.";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function revalidateDashboard() {
  revalidatePath("/dashboard");
  revalidatePath("/forms");
}

export async function createForm(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = createFormInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Título no válido.",
    };
  }

  const { user } = await requireSession();
  const title = parsed.data.title;
  const draftSchema = buildDefaultFormSchema(title);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const form = await prisma.form.create({
        data: {
          title,
          slug: buildFormSlug(title),
          ownerId: user.id,
          draftSchema: draftSchema as unknown as Prisma.InputJsonValue,
        },
        select: { id: true },
      });

      revalidateDashboard();
      return { ok: true, data: { id: form.id } };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        continue;
      }

      console.error("createForm failed", error);
      return { ok: false, error: GENERIC_ERROR };
    }
  }

  return { ok: false, error: "No se pudo generar una URL única para el formulario." };
}

export async function renameForm(input: unknown): Promise<ActionResult> {
  const parsed = renameFormInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Datos no válidos.",
    };
  }

  const { user } = await requireSession();
  const { id, title } = parsed.data;

  const form = await prisma.form.findFirst({
    where: { id, ownerId: user.id },
    select: { id: true, draftSchema: true },
  });

  if (!form) {
    return { ok: false, error: NOT_FOUND_ERROR };
  }

  const nextDraft = updateDraftSchemaTitle(form.draftSchema, title);

  try {
    await prisma.form.update({
      where: { id: form.id },
      data: {
        title,
        ...(nextDraft !== form.draftSchema
          ? { draftSchema: nextDraft as Prisma.InputJsonValue }
          : {}),
      },
    });
  } catch (error) {
    console.error("renameForm failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }

  revalidateDashboard();
  return { ok: true, data: undefined };
}

export async function duplicateForm(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = formIdInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: NOT_FOUND_ERROR };
  }

  const { user } = await requireSession();

  const source = await prisma.form.findFirst({
    where: { id: parsed.data.id, ownerId: user.id },
  });

  if (!source) {
    return { ok: false, error: NOT_FOUND_ERROR };
  }

  const title = buildDuplicateTitle(source.title);
  const draftSchema = updateDraftSchemaTitle(source.draftSchema, title);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const copy = await prisma.form.create({
        data: {
          title,
          description: source.description,
          slug: buildFormSlug(title),
          ownerId: user.id,
          status: "DRAFT",
          draftSchema:
            draftSchema === null
              ? Prisma.JsonNull
              : (draftSchema as Prisma.InputJsonValue),
        },
        select: { id: true },
      });

      revalidateDashboard();
      return { ok: true, data: { id: copy.id } };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        continue;
      }

      console.error("duplicateForm failed", error);
      return { ok: false, error: GENERIC_ERROR };
    }
  }

  return { ok: false, error: "No se pudo duplicar el formulario." };
}

export async function deleteForm(input: unknown): Promise<ActionResult> {
  const parsed = formIdInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: NOT_FOUND_ERROR };
  }

  const { user } = await requireSession();

  try {
    const result = await prisma.form.deleteMany({
      where: { id: parsed.data.id, ownerId: user.id },
    });

    if (result.count === 0) {
      return { ok: false, error: NOT_FOUND_ERROR };
    }
  } catch (error) {
    console.error("deleteForm failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }

  revalidateDashboard();
  return { ok: true, data: undefined };
}
