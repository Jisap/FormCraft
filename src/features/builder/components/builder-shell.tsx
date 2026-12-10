"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, Pencil, Plus, Redo2, Undo2 } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import { saveDraftSchema } from "@/features/builder/actions";
import { EditFormDetailsDialog } from "@/features/builder/components/edit-form-details-dialog";
import { FieldPropertiesPanel } from "@/features/builder/components/field-properties-panel";
import { PagesBar } from "@/features/builder/components/pages-bar";
import { SortableFieldRow } from "@/features/builder/components/sortable-field-row";
import type { EditorForm } from "@/features/builder/queries";
import { countSchemaFields, getFieldCategories } from "@/features/builder/registry";
import type { FieldPatch } from "@/features/builder/schema-ops";
import type { FieldType } from "@/lib/validations/form-schema";
import { BuilderStoreProvider, useBuilderStore } from "@/stores/builder-store-provider";

type BuilderShellProps = {
  form: EditorForm;
};

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

const PANEL_CLASS =
  "flex min-h-[320px] flex-col rounded-xl border bg-card text-card-foreground";

const AUTOSAVE_DELAY_MS = 1200;

export function BuilderShell({ form }: BuilderShellProps) {
  return (
    // `key` reinicia el store si se navega de un formulario a otro sin recargar.
    <BuilderStoreProvider key={form.id} formId={form.id} initialSchema={form.schema}>
      <BuilderEditor form={form} />
    </BuilderStoreProvider>
  );
}

function BuilderEditor({ form }: BuilderShellProps) {
  const schema = useBuilderStore((state) => state.schema);
  const selectedFieldId = useBuilderStore((state) => state.selectedFieldId);
  const activePageId = useBuilderStore((state) => state.activePageId);
  const addField = useBuilderStore((state) => state.addField);
  const removeField = useBuilderStore((state) => state.removeField);
  const updateField = useBuilderStore((state) => state.updateField);
  const moveField = useBuilderStore((state) => state.moveField);
  const selectField = useBuilderStore((state) => state.selectField);
  const undo = useBuilderStore((state) => state.undo);
  const redo = useBuilderStore((state) => state.redo);
  const canUndo = useBuilderStore((state) => state.past.length > 0);
  const canRedo = useBuilderStore((state) => state.future.length > 0);

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const lastSavedRef = useRef<string>(JSON.stringify(form.schema));
  const schemaRef = useRef(schema);

  const status = FORM_STATUS_META[form.status];
  const categories = getFieldCategories();
  const fieldCount = countSchemaFields(schema);
  const activePage =
    schema.pages.find((page) => page.id === activePageId) ?? schema.pages[0];
  const fields = activePage?.fields ?? [];
  const selectedField = fields.find((field) => field.id === selectedFieldId) ?? null;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    schemaRef.current = schema;
    setSaveState((current) => {
      // Mientras una petición está en vuelo, su resolución decide el estado.
      if (current === "saving") return current;
      return JSON.stringify(schema) === lastSavedRef.current ? "saved" : "dirty";
    });
  }, [schema]);

  function persistCurrentSchema() {
    const current = schemaRef.current;
    const serialized = JSON.stringify(current);
    if (serialized === lastSavedRef.current) {
      setSaveState("saved");
      return;
    }

    setSaveState("saving");
    startTransition(async () => {
      const result = await saveDraftSchema({ formId: form.id, schema: current });
      if (!result.ok) {
        setSaveState("error");
        toast.error(result.error);
        return;
      }
      lastSavedRef.current = serialized;
      // Only mark "saved" if no newer changes happened while saving.
      if (JSON.stringify(schemaRef.current) === serialized) {
        setSaveState("saved");
      } else {
        setSaveState("dirty");
      }
    });
  }

  useEffect(() => {
    if (saveState !== "dirty") return;
    const timer = window.setTimeout(() => {
      persistCurrentSchema();
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema, saveState]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey)) return;

      const key = event.key.toLowerCase();
      if (key !== "z" && key !== "y") return;

      // Dejar que los controles de texto usen su propio historial nativo.
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;

      if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      } else {
        event.preventDefault();
        undo();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  function handleAddField(type: FieldType) {
    addField(type);
  }

  function handleRemoveField(fieldId: string) {
    removeField(fieldId);
  }

  function handleChangeField(fieldId: string, patch: FieldPatch) {
    updateField(fieldId, patch);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    moveField(String(active.id), String(over.id));
  }

  const saveLabel =
    saveState === "saving" || isPending
      ? "Guardando..."
      : saveState === "dirty"
        ? "Cambios sin guardar"
        : saveState === "error"
          ? "Error al guardar"
          : "Guardado";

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
            <div className="flex min-w-0 items-center gap-1">
              <h1 className="truncate text-xl font-semibold tracking-tight">{form.title}</h1>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0"
                onClick={() => setDetailsOpen(true)}
                aria-label="Editar título y descripción"
                title="Editar título y descripción"
              >
                <Pencil className="size-3.5" />
              </Button>
            </div>
            <p className="truncate text-sm text-muted-foreground">/{form.slug}</p>
            {form.description ? (
              <p className="truncate text-sm text-muted-foreground">{form.description}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            {saveState === "saving" || isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : saveState === "saved" || saveState === "idle" ? (
              <Check className="size-3.5" />
            ) : null}
            {saveLabel}
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Deshacer"
              title="Deshacer (Ctrl+Z)"
            >
              <Undo2 className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Rehacer"
              title="Rehacer (Ctrl+Shift+Z)"
            >
              <Redo2 className="size-4" />
            </Button>
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
          <Badge variant="outline">
            {fieldCount} campo{fieldCount === 1 ? "" : "s"}
          </Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={persistCurrentSchema}
            disabled={saveState === "saving" || isPending || saveState === "idle" || saveState === "saved"}
          >
            Guardar
          </Button>
        </div>
      </header>

      <PagesBar />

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
            <p className="text-xs text-muted-foreground">Arrastra para reordenar los campos.</p>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            {fields.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-8 text-center">
                <div>
                  <p className="font-medium">Empieza añadiendo un campo</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Selecciona un tipo en el panel izquierdo; los cambios se guardan solos.
                  </p>
                </div>
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
                  <ul className="flex flex-col gap-2">
                    {fields.map((field) => (
                      <SortableFieldRow
                        key={field.id}
                        field={field}
                        selected={field.id === selectedFieldId}
                        onSelect={selectField}
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </section>

        <section className={PANEL_CLASS} aria-label="Propiedades">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Propiedades</h2>
            <p className="text-xs text-muted-foreground">Configura el campo seleccionado.</p>
          </div>
          <FieldPropertiesPanel
            field={selectedField}
            onChange={handleChangeField}
            onRemove={handleRemoveField}
          />
        </section>
      </div>

      <EditFormDetailsDialog
        formId={form.id}
        currentTitle={form.title}
        currentDescription={form.description}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}
