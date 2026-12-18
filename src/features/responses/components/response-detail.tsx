import Link from "next/link";
import { AlertTriangle, Download } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildResponsesHref } from "@/features/responses/filters";
import {
  buildFallbackAnswerRows,
  buildResponseSections,
  formatResponseDateTime,
} from "@/features/responses/lib";
import type { ResponseDetail } from "@/features/responses/queries";

type ResponseDetailViewProps = {
  response: ResponseDetail;
};

export function ResponseDetailView({ response }: ResponseDetailViewProps) {
  const sections = response.schema
    ? buildResponseSections(response.schema, response.answers)
    : [];
  const fallbackRows = response.schema
    ? []
    : buildFallbackAnswerRows(response.answers);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <Button variant="outline" size="sm" asChild>
            <a href={`/api/forms/${response.form.id}/responses/export`}>
              <Download className="size-4" />
              Exportar respuestas del formulario (CSV)
            </a>
          </Button>
        </div>
        {!response.schema ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-destructive" />
                Esquema no disponible
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              No se pudo interpretar el esquema de la versión. Se muestran los
              valores originales.
            </CardContent>
          </Card>
        ) : null}

        {response.schema && sections.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Esta versión no contiene campos respondibles.
            </CardContent>
          </Card>
        ) : null}

        {sections.map((section) => (
          <Card key={section.pageId}>
            <CardHeader>
              <h2 className="font-medium">{section.pageTitle}</h2>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col divide-y">
                {section.rows.map((row) => (
                  <div
                    key={row.fieldId}
                    className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:gap-4"
                  >
                    <dt className="shrink-0 text-sm text-muted-foreground sm:w-48">
                      {row.label}
                    </dt>
                    <dd className="min-w-0 whitespace-pre-line break-words">
                      {row.value || (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        ))}

        {fallbackRows.length > 0 ? (
          <Card>
            <CardHeader>
              <h2 className="font-medium">Valores originales</h2>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col divide-y">
                {fallbackRows.map((row) => (
                  <div key={row.fieldId} className="flex flex-col gap-1 py-2.5">
                    <dt className="text-sm text-muted-foreground">
                      <code>{row.label}</code>
                    </dt>
                    <dd className="whitespace-pre-line break-words">
                      {row.value || "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="h-fit" size="sm">
        <CardHeader>
          <h2 className="font-medium">Envío</h2>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Formulario</dt>
              <dd>
                <Link
                  href={buildResponsesHref({ formId: response.form.id })}
                  className="font-medium hover:underline focus-visible:underline focus-visible:outline-none"
                >
                  {response.form.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  /{response.form.slug}
                </p>
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Versión</dt>
              <dd className="flex items-center gap-2">
                <Badge variant="outline">v{response.version.version}</Badge>
                <span className="text-xs text-muted-foreground">
                  publicada el{" "}
                  {formatResponseDateTime(response.version.publishedAt)}
                </span>
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Recibida</dt>
              <dd>
                <time dateTime={response.submittedAt}>
                  {formatResponseDateTime(response.submittedAt)}
                </time>
              </dd>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">ID</dt>
              <dd className="break-all text-xs">
                <code>{response.id}</code>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
