import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import type { EditorForm } from "@/features/builder/queries";

type BuilderShellProps = {
  form: EditorForm;
};

const PANEL_CLASS =
  "flex min-h-[320px] flex-col rounded-xl border bg-card text-card-foreground";

export function BuilderShell({ form }: BuilderShellProps) {
  const status = FORM_STATUS_META[form.status];
  const fieldCount = form.schema.pages.reduce(
    (count, page) => count + page.fields.length,
    0,
  );

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button variant="ghost" size="icon-sm" asChild className="mt-0.5 shrink-0">
            <Link href="/forms" aria-label="Volver a formularios">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Editor de formulario
            </p>
            <h1 className="truncate text-xl font-semibold tracking-tight">
              {form.title}
            </h1>
            <p className="truncate text-sm text-muted-foreground">/{form.slug}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={status.variant}>{status.label}</Badge>
          <Badge variant="outline">
            {fieldCount} campo{fieldCount === 1 ? "" : "s"}
          </Badge>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <section className={PANEL_CLASS} aria-label="Campos">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Campos</h2>
            <p className="text-xs text-muted-foreground">
              Catálogo y estructura del formulario.
            </p>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4 text-sm text-muted-foreground">
            <p>El catálogo de campos se añadirá en el siguiente paso.</p>
            <div className="rounded-lg border border-dashed p-3">
              <p className="font-medium text-foreground">Páginas</p>
              <p className="mt-1 text-xs">
                {form.schema.pages.length} página
                {form.schema.pages.length === 1 ? "" : "s"} en el borrador.
              </p>
            </div>
          </div>
        </section>

        <section className={PANEL_CLASS} aria-label="Lienzo">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Lienzo</h2>
            <p className="text-xs text-muted-foreground">
              Previsualización de la estructura del formulario.
            </p>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            {fieldCount === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-8 text-center">
                <div>
                  <p className="font-medium">Empieza añadiendo un campo</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Aquí verás los campos del formulario a medida que los
                    construyas.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {form.schema.pages.flatMap((page) =>
                  page.fields.map((field) => (
                    <li
                      key={field.id}
                      className="rounded-lg border bg-background px-3 py-2"
                    >
                      <p className="text-sm font-medium">{field.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {field.type}
                      </p>
                    </li>
                  )),
                )}
              </ul>
            )}
          </div>
        </section>

        <section className={PANEL_CLASS} aria-label="Propiedades">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Propiedades</h2>
            <p className="text-xs text-muted-foreground">
              Configura el campo seleccionado.
            </p>
          </div>
          <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
            <p>Selecciona un campo para editar sus propiedades.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
