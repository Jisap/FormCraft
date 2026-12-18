import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Sparkles } from "lucide-react";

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
    <main className="flex min-h-dvh flex-col bg-hero">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shadow-primary/25">
            <Sparkles className="size-3.5" />
          </span>
          FormCraft
        </div>
        <div className="animate-enter rounded-2xl border border-t-4 border-t-primary bg-card p-6 text-card-foreground surface-glow sm:p-9">
          <PublicForm slug={form.slug} schema={form.schema} />
        </div>
        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" />
          v{form.version} · Creado con FormCraft
        </p>
      </div>
    </main>
  );
}
