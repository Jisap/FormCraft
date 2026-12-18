"use client";

import { useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CreateFormDialog } from "@/features/dashboard/components/create-form-dialog";
import { FormCard } from "@/features/dashboard/components/form-card";
import type { FormSummary } from "@/features/dashboard/types";

type FormsViewProps = {
  forms: FormSummary[];
};

export function FormsView({ forms }: FormsViewProps) {
  const [query, setQuery] = useState("");

  const filteredForms = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return forms;
    }

    return forms.filter(
      (form) =>
        form.title.toLowerCase().includes(normalized) ||
        form.slug.toLowerCase().includes(normalized),
    );
  }, [forms, query]);

  if (forms.length === 0) {
    return (
      <Card className="surface-glow">
        <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
            <FileText className="size-7" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="text-lg font-medium">Aún no tienes formularios</p>
            <p className="text-sm text-muted-foreground">
              Crea el primero y empieza a recoger respuestas.
            </p>
          </div>
          <CreateFormDialog />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por título o URL…"
            aria-label="Buscar formularios"
            className="pl-8"
          />
        </div>
        <CreateFormDialog />
      </div>

      {filteredForms.length === 0 ? (
        <Card className="surface-glow">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Search className="size-6" />
            </span>
            <p className="text-sm text-muted-foreground">
              No hay formularios que coincidan con “{query.trim()}”.
            </p>
            <Button variant="outline" size="sm" onClick={() => setQuery("")}>
              Limpiar búsqueda
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredForms.map((form) => (
            <FormCard key={form.id} form={form} />
          ))}
        </div>
      )}
    </div>
  );
}
