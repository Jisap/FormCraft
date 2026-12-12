import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";
import { buildDefaultFormSchema } from "@/features/dashboard/lib";

export type EditorForm = {
  id: string;
  title: string;
  description: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  slug: string;
  /** ISO de `Form.updatedAt`; se usa como versión optimista al guardar. */
  version: string;
  schema: FormSchema;
  /** Número de la versión publicada actual, si existe. */
  publishedVersion: number | null;
};

export async function getFormForEditor(
  formId: string,
  userId: string,
): Promise<EditorForm> {
  const form = await prisma.form.findFirst({
    where: { id: formId, ownerId: userId },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      slug: true,
      draftSchema: true,
      updatedAt: true,
      publishedVersion: { select: { version: true } },
    },
  });

  if (!form) {
    notFound();
  }

  const parsed = formSchema.safeParse(form.draftSchema);
  const schema = parsed.success
    ? parsed.data
    : buildDefaultFormSchema(form.title);

  return {
    id: form.id,
    title: form.title,
    description: form.description,
    status: form.status,
    slug: form.slug,
    version: form.updatedAt.toISOString(),
    schema,
    publishedVersion: form.publishedVersion?.version ?? null,
  };
}
