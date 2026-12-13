import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildResponseDetailHref } from "@/features/responses/filters";
import { formatResponseDateTime } from "@/features/responses/lib";
import type { ResponseListItem } from "@/features/responses/queries";

type ResponsesTableProps = {
  items: ResponseListItem[];
};

export function ResponsesTable({ items }: ResponsesTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="sr-only">Respuestas recibidas</caption>
          <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Formulario
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Versión
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Resumen
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Recibida
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="px-4 py-3">
                  <Link
                    href={`/responses?formId=${encodeURIComponent(item.formId)}`}
                    className="font-medium hover:underline focus-visible:underline focus-visible:outline-none"
                  >
                    {item.formTitle}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    /{item.formSlug}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline">v{item.version}</Badge>
                </td>
                <td className="max-w-md px-4 py-3">
                  <p className="line-clamp-2 text-muted-foreground">
                    {item.preview}
                  </p>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  <time dateTime={item.submittedAt}>
                    {formatResponseDateTime(item.submittedAt)}
                  </time>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={buildResponseDetailHref(item.id)}>
                      Ver
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
