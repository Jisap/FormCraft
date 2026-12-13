import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  buildResponsesHref,
  type ResponsesSearch,
} from "@/features/responses/filters";

type ResponsesPaginationProps = {
  search: ResponsesSearch;
  total: number;
  page: number;
  pageCount: number;
};

export function ResponsesPagination({
  search,
  total,
  page,
  pageCount,
}: ResponsesPaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Paginación de respuestas"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      {page > 1 ? (
        <Button variant="outline" size="sm" asChild>
          <Link href={buildResponsesHref(search, { page: page - 1 })}>
            <ChevronLeft className="size-4" />
            Anterior
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled>
          <ChevronLeft className="size-4" />
          Anterior
        </Button>
      )}

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Página {page} de {pageCount} · {total} respuesta{total === 1 ? "" : "s"}
      </p>

      {page < pageCount ? (
        <Button variant="outline" size="sm" asChild>
          <Link href={buildResponsesHref(search, { page: page + 1 })}>
            Siguiente
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled>
          Siguiente
          <ChevronRight className="size-4" />
        </Button>
      )}
    </nav>
  );
}
