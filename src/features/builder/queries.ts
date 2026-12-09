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
  schema: FormSchema;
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
    schema,
  };
}
