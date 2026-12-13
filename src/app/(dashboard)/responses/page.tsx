import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResponsesPagination } from "@/features/responses/components/responses-pagination";
import { ResponsesTable } from "@/features/responses/components/responses-table";
import { parseResponsesSearch } from "@/features/responses/filters";
import { getResponsesForUser } from "@/features/responses/queries";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Respuestas",
};

type ResponsesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResponsesPage({
  searchParams,
}: ResponsesPageProps) {
  const { user } = await requireSession();
  const search = parseResponsesSearch(await searchParams);
  const data = await getResponsesForUser(user.id, search);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Respuestas"
        description="Consulta las respuestas recibidas, su formulario y la versión con la que se enviaron."
        actions={
          <Button variant="outline" asChild>
            <Link href="/forms">Ir a formularios</Link>
          </Button>
        }
      />

      {data.total === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <Inbox className="size-10 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <p className="text-lg font-medium">Aún no hay respuestas</p>
              <p className="text-sm text-muted-foreground">
                Publica un formulario y compártelo para empezar a recibirlas.
              </p>
            </div>
            <Button asChild>
              <Link href="/forms">Gestionar formularios</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <ResponsesTable items={data.items} />
          <ResponsesPagination
            search={search}
            total={data.total}
            page={data.page}
            pageCount={data.pageCount}
          />
        </div>
      )}
    </div>
  );
}
