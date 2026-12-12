import type { Metadata } from "next";

import { getPublishedFormBySlug } from "@/features/publication/queries";
import { FormRenderer } from "@/features/renderer/form-renderer";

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

export default async function PublicFormPage({ params }: PublicFormPageProps) {
  const { slug } = await params;
  const form = await getPublishedFormBySlug(slug);

  return (
    <main className="flex min-h-dvh flex-col bg-muted/30">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-14">
        <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-8">
          <FormRenderer schema={form.schema} paginate />
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          v{form.version} · Creado con FormCraft
        </p>
      </div>
    </main>
  );
}
