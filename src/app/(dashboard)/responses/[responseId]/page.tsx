import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ResponseDetailView } from "@/features/responses/components/response-detail";
import { buildResponsesHref } from "@/features/responses/filters";
import { getResponseForUser } from "@/features/responses/queries";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Respuesta",
};

type ResponseDetailPageProps = {
  params: Promise<{ responseId: string }>;
};

export default async function ResponseDetailPage({
  params,
}: ResponseDetailPageProps) {
  const { user } = await requireSession();
  const { responseId } = await params;
  const response = await getResponseForUser(user.id, responseId);

  if (!response) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Respuesta"
        description={`${response.form.title} · versión ${response.version.version}`}
        actions={
          <Button variant="outline" asChild>
            <Link
              href={buildResponsesHref({
                formId: response.form.id,
                versionId: response.version.id,
              })}
            >
              <ArrowLeft className="size-4" />
              Volver a respuestas
            </Link>
          </Button>
        }
      />
      <ResponseDetailView response={response} />
    </div>
  );
}
