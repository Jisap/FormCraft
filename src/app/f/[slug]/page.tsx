import type { Metadata } from "next";
import { cookies } from "next/headers";

import { getPublishedFormBySlug } from "@/features/publication/queries";
import {
  isDuplicateVisit,
  trackVisit,
  visitCookieName,
} from "@/features/analytics/lib";
import { PublicForm } from "./public-form";

export const instant = false;

type PublicFormPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PublicFormPageProps): Promise<Metadata> {
  const { slug } = await params;
  const form = await getPublishedFormBySlug(slug);

  return {
    title: form.title,
    description: form.description ?? undefined,
  };
}

export default async function PublicFormPage({
  params,
}: PublicFormPageProps) {
  const { slug } = await params;
  const form = await getPublishedFormBySlug(slug);

  const cookieStore = await cookies();
  const isDup = isDuplicateVisit(cookieStore, form.id);

  if (!isDup) {
    // Registra la visita únicamente si no es una recarga reciente del mismo
    // visitante (la cookie evita contar recargas como usuarios únicos).
    await trackVisit({
      formId: form.id,
      formVersionId: form.publishedVersionId,
    });
    try {
      cookieStore.set(visitCookieName(form.id), "1", {
        maxAge: 60 * 60,
        path: "/",
      });
    } catch {
      // Las cookies de lectura/escritura durante el render del servidor pueden
      // no estar disponibles en todos los entornos; la visita ya se registró.
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-muted/30">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-t-4 border-t-primary bg-card p-6 text-card-foreground shadow-sm sm:p-8">
          <PublicForm slug={form.slug} schema={form.schema} />
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          v{form.version} · Creado con FormCraft
        </p>
      </div>
    </main>
  );
}
