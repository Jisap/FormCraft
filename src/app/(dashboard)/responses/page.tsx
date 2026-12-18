import type { Metadata } from "next";
import Link from "next/link";
import { Download, Inbox, Search } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResponsesFilters } from "@/features/responses/components/responses-filters";
import { ResponsesPagination } from "@/features/responses/components/responses-pagination";
import { ResponsesTable } from "@/features/responses/components/responses-table";
import {
  buildResponseExportHref,
  parseResponsesSearch,
} from "@/features/responses/filters";
import {
  getResponseFilterOptions,
  getResponsesForUser,
} from "@/features/responses/queries";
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
  const [data, options] = await Promise.all([
    getResponsesForUser(user.id, search),
    getResponseFilterOptions(user.id),
  ]);

  const hasAnyResponses = options.forms.length > 0;
  const exportHref =
    search.formId && data.total > 0
      ? buildResponseExportHref(search.formId, search)
      : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Respuestas"
        description="Consulta las respuestas recibidas, su formulario y la versión con la que se enviaron."
        actions={
          <>
            {exportHref ? (
              <>
                <Button asChild>
                  <Link href={exportHref}>
                    <Download className="size-4" />
                    Exportar CSV
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href={`${exportHref}${exportHref.includes("?") ? "&" : "?"}format=json`}>
                    <Download className="size-4" />
                    JSON
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href={`${exportHref}${exportHref.includes("?") ? "&" : "?"}format=xlsx`}>
                    <Download className="size-4" />
                    XLSX
                  </Link>
                </Button>
              </>
            ) : hasAnyResponses ? (
              <Button variant="outline" disabled title="Filtra por un formulario para exportar">
                <Download className="size-4" />
                Exportar (elige formulario)
              </Button>
            ) : null}
            <Button variant="outline" asChild>
              <Link href="/forms">Ir a formularios</Link>
            </Button>
          </>
        }
      />

      {!hasAnyResponses ? (
        <Card className="surface-glow">
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
              <Inbox className="size-7" />
            </span>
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
          <ResponsesFilters forms={options.forms} initial={search} />

          {data.total === 0 ? (
            <Card className="surface-glow">
              <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                  <Search className="size-6" />
                </span>
                <p className="text-sm text-muted-foreground">
                  No hay respuestas que coincidan con los filtros.
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/responses">Limpiar filtros</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <ResponsesTable items={data.items} />
              <ResponsesPagination
                search={search}
                total={data.total}
                page={data.page}
                pageCount={data.pageCount}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
