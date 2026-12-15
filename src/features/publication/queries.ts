import { cache } from "react";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { formSchema, type FormSchema } from "@/lib/validations/form-schema";

export type PublishedForm = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  version: number;
  publishedVersionId: string;
  schema: FormSchema;
};

/**
 * Carga la versión publicada visible en `/f/[slug]`.
 *
 * Solo devuelve formularios `PUBLISHED` con una versión enlazada. Si el slug no
 * existe, no está publicado o el JSON guardado no es válido, responde 404.
 * `cache` memoiza la consulta entre `generateMetadata` y la página.
 */
export const getPublishedFormBySlug = cache(
  async (slug: string): Promise<PublishedForm> => {
    const form = await prisma.form.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        publishedVersionId: { not: null },
      },
      select: {
        id: true,
        title: true,
        description: true,
        slug: true,
        publishedVersion: {
          select: { id: true, version: true, schema: true },
        },
      },
    });

    if (!form?.publishedVersion) {
      notFound();
    }

    const parsed = formSchema.safeParse(form.publishedVersion.schema);
    if (!parsed.success) {
      notFound();
    }

    return {
      id: form.id,
      title: form.title,
      description: form.description,
      slug: form.slug,
      version: form.publishedVersion.version,
      publishedVersionId: form.publishedVersion.id,
      schema: parsed.data,
    };
  },
);
