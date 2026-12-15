"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { ResponsesSearch } from "@/features/responses/filters";
import type { ResponseFormOption } from "@/features/responses/queries";

const selectClassName =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2 py-1 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30";

type ResponsesFiltersProps = {
  forms: ResponseFormOption[];
  initial: ResponsesSearch;
};

export function ResponsesFilters({ forms, initial }: ResponsesFiltersProps) {
  const router = useRouter();
  const [formId, setFormId] = useState(initial.formId ?? "");
  const [versionId, setVersionId] = useState(initial.versionId ?? "");
  const [from, setFrom] = useState(initial.from ?? "");
  const [to, setTo] = useState(initial.to ?? "");
  const [search, setSearch] = useState(initial.search ?? "");

  const selectedForm = forms.find((form) => form.id === formId);
  const versions = selectedForm?.versions ?? [];
  const hasFilters = Boolean(formId || versionId || from || to || search);

  function handleFormChange(value: string) {
    setFormId(value);
    setVersionId("");
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    if (formId) params.set("formId", formId);
    if (versionId) params.set("versionId", versionId);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (search) params.set("search", search);

    const query = params.toString();
    router.push(query ? `/responses?${query}` : "/responses");
  }

  function clearFilters() {
    setFormId("");
    setVersionId("");
    setFrom("");
    setTo("");
    setSearch("");
    router.push("/responses");
  }

  return (
    <form
      onSubmit={applyFilters}
      className="flex flex-col gap-3 rounded-xl border bg-card p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="response-form">Formulario</Label>
          <select
            id="response-form"
            value={formId}
            onChange={(event) => handleFormChange(event.target.value)}
            className={selectClassName}
          >
            <option value="">Todos</option>
            {forms.map((form) => (
              <option key={form.id} value={form.id}>
                {form.title} ({form.responseCount})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="response-version">Versión</Label>
          <select
            id="response-version"
            value={versionId}
            onChange={(event) => setVersionId(event.target.value)}
            disabled={!selectedForm}
            className={selectClassName}
          >
            <option value="">Todas</option>
            {versions.map((version) => (
              <option key={version.id} value={version.id}>
                v{version.version} ({version.responseCount})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="response-from">Desde</Label>
          <input
            id="response-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => setFrom(event.target.value)}
            className={selectClassName}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="response-to">Hasta</Label>
          <input
            id="response-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => setTo(event.target.value)}
            className={selectClassName}
          />
        </div>

        <div className="flex flex-col gap-1.5 xl:col-span-2">
          <Label htmlFor="response-search">Buscar en respuestas</Label>
          <input
            id="response-search"
            type="text"
            placeholder="Contenido de las respuestas"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={selectClassName}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm">
          <Filter className="size-4" />
          Aplicar filtros
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={clearFilters}
          disabled={!hasFilters}
        >
          <X className="size-4" />
          Limpiar
        </Button>
      </div>
    </form>
  );
}
