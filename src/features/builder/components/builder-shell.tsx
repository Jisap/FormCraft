"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addFieldToSchema, removeFieldFromSchema } from "@/features/builder/schema-ops";
import { countSchemaFields, getFieldCategories, getFieldDefinition } from "@/features/builder/registry";
import type { EditorForm } from "@/features/builder/queries";
import type { FieldType, FormSchema } from "@/lib/validations/form-schema";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type BuilderShellProps = {
  form: EditorForm;
};

const PANEL_CLASS =
  "flex min-h-[320px] flex-col rounded-xl border bg-card text-card-foreground";

export function BuilderShell({ form }: BuilderShellProps) {
  const [schema, setSchema] = useState<FormSchema>(form.schema);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const status = FORM_STATUS_META[form.status];
  const categories = getFieldCategories();
  const fieldCount = countSchemaFields(schema);
  const selectedField =
    schema.pages.flatMap((page) => page.fields).find((field) => field.id === selectedFieldId) ?? null;
  const selectedDefinition = selectedField ? getFieldDefinition(selectedField.type) : null;

  function handleAddField(type: FieldType) {
    const result = addFieldToSchema(schema, type);
    setSchema(result.schema);
    setSelectedFieldId(result.createdFieldId);
  }

  function handleRemoveField(fieldId: string) {
    setSchema((current) => removeFieldFromSchema(current, fieldId));
    setSelectedFieldId((current) => (current === fieldId ? null : current));
  }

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
            <h1 className="truncate text-xl font-semibold tracking-tight">{form.title}</h1>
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
            <p className="text-xs text-muted-foreground">Añade campos al borrador.</p>
          </div>
          <div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
            {categories.map((category) => (
              <div key={category.category} className="flex flex-col gap-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {category.label}
                </p>
                <div className="flex flex-col gap-2">
                  {category.items.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => handleAddField(item.type)}
                      className="flex items-start justify-between gap-3 rounded-lg border bg-background px-3 py-2 text-left hover:bg-muted/50"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{item.label}</span>
                        <span className="block text-xs text-muted-foreground">{item.description}</span>
                      </span>
                      <Plus className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={PANEL_CLASS} aria-label="Lienzo">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Lienzo</h2>
            <p className="text-xs text-muted-foreground">Estructura actual del borrador.</p>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            {fieldCount === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-8 text-center">
                <div>
                  <p className="font-medium">Empieza añadiendo un campo</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Selecciona un tipo en el panel izquierdo.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {schema.pages.flatMap((page) =>
                  page.fields.map((field) => {
                    const definition = getFieldDefinition(field.type);
                    const selected = field.id === selectedFieldId;
                    return (
                      <li key={field.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedFieldId(field.id)}
                          className={`flex w-full items-start justify-between gap-3 rounded-lg border px-3 py-2 text-left ${
                            selected ? "border-primary bg-primary/5" : "bg-background hover:bg-muted/50"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">{field.label}</span>
                            <span className="block text-xs text-muted-foreground">{definition.label}</span>
                          </span>
                          <span className="text-xs text-muted-foreground">{field.required ? "Obligatorio" : ""}</span>
                        </button>
                      </li>
                    );
                  }),
                )}
              </ul>
            )}
          </div>
        </section>

        <section className={PANEL_CLASS} aria-label="Propiedades">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Propiedades</h2>
            <p className="text-xs text-muted-foreground">Configura el campo seleccionado.</p>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-4">
            {selectedField && selectedDefinition ? (
              <>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Tipo</p>
                  <p className="mt-1 text-sm font-medium">{selectedDefinition.label}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Etiqueta</p>
                  <p className="mt-1 text-sm">{selectedField.label}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Identificador</p>
                  <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{selectedField.id}</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  La edición de propiedades y el guardado se añadirán en los siguientes pasos.
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveField(selectedField.id)}
                >
                  Eliminar campo
                </Button>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground">
                <p>Selecciona un campo para ver sus propiedades.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
