"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Download, Loader2, Pencil, Plus, Redo2, Undo2 } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import { saveDraftSchema } from "@/features/builder/actions";
import { EditFormDetailsDialog } from "@/features/builder/components/edit-form-details-dialog";
import { FieldPropertiesPanel } from "@/features/builder/components/field-properties-panel";
import { PagesBar } from "@/features/builder/components/pages-bar";
import { PreviewFormDialog } from "@/features/builder/components/preview-form-dialog";
import { PublicationControls } from "@/features/builder/components/publication-controls";
import { WebhookDialog } from "@/features/builder/components/webhook-dialog";
import { SortableFieldRow } from "@/features/builder/components/sortable-field-row";
import {
  publishForm,
  unpublishForm,
} from "@/features/builder/publication-actions";
import type { EditorForm } from "@/features/builder/queries";
import {
  countSchemaFields,
  getFieldCategories,
  type FieldRegistryItem,
} from "@/features/builder/registry";
import type { FieldPatch, RulePatch } from "@/features/builder/schema-ops";
import type { ConditionRule, FieldType, FormSchema } from "@/lib/validations/form-schema";
import { BuilderStoreProvider, useBuilderStore } from "@/stores/builder-store-provider";

type BuilderShellProps = {
  form: EditorForm;
};

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error" | "conflict";

const PANEL_CLASS =
  "flex min-h-[320px] flex-col rounded-xl border bg-card text-card-foreground shadow-xs";

const AUTOSAVE_DELAY_MS = 1200;

function CatalogFieldButton({
  item,
  onAdd,
}: {
  item: FieldRegistryItem;
  onAdd: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `catalog:${item.type}`,
      data: { kind: "catalog", fieldType: item.type },
    });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onAdd}
      style={
        transform ? { transform: CSS.Translate.toString(transform) } : undefined
      }
      className={`flex cursor-grab items-start justify-between gap-3 rounded-lg border bg-background px-3 py-2 text-left transition-all hover:border-primary/30 hover:bg-primary/5 active:cursor-grabbing ${
        isDragging ? "opacity-50" : ""
      }`}
      {...listeners}
      {...attributes}
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium">{item.label}</span>
        <span className="block text-xs text-muted-foreground">
          {item.description}
        </span>
      </span>
      <Plus className="mt-0.5 size-4 shrink-0 text-primary/70" />
    </button>
  );
}

/**
 * Traduce el elemento sobre el que se suelta un campo del catálogo a la página
 * e índice de inserción. Soltar sobre una fila inserta antes de esa fila;
 * soltar sobre el lienzo vacío añade al final.
 */
function resolveCatalogTarget(
  over: DragEndEvent["over"],
  schema: FormSchema,
): { pageId: string; index?: number } | null {
  if (!over) return null;

  const data = over.data.current;
  if (data?.kind === "canvas" && typeof data.pageId === "string") {
    return { pageId: data.pageId };
  }

  const overId = String(over.id);
  for (const page of schema.pages) {
    const index = page.fields.findIndex((field) => field.id === overId);
    if (index >= 0) {
      return { pageId: page.id, index };
    }
  }

  return null;
}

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
  const addRule = useBuilderStore((state) => state.addRule);
  const removeRule = useBuilderStore((state) => state.removeRule);
  const updateRule = useBuilderStore((state) => state.updateRule);
  const undo = useBuilderStore((state) => state.undo);
  const redo = useBuilderStore((state) => state.redo);
  const canUndo = useBuilderStore((state) => state.past.length > 0);
  const canRedo = useBuilderStore((state) => state.future.length > 0);

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isPublishing, startPublishing] = useTransition();
  const router = useRouter();
  const lastSavedRef = useRef<string>(JSON.stringify(form.schema));
  const schemaRef = useRef(schema);
  // Versión optimista: `Form.updatedAt` que espera el servidor al guardar.
  const versionRef = useRef<string>(form.version);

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

  const { setNodeRef: setCanvasRef, isOver } = useDroppable({
    id: `canvas:${activePage?.id ?? "none"}`,
    data: { kind: "canvas", pageId: activePage?.id },
  });

  useEffect(() => {
    schemaRef.current = schema;
    setSaveState((current) => {
      // Mientras una petición está en vuelo, su resolución decide el estado.
      if (current === "saving") return current;
      // Un conflicto exige recargar; no reintentar el autosave en bucle.
      if (current === "conflict") return current;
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
      const result = await saveDraftSchema({
        formId: form.id,
        schema: current,
        version: versionRef.current,
      });
      if (!result.ok) {
        if (result.conflict) {
          setSaveState("conflict");
          toast.error(result.error);
        } else {
          setSaveState("error");
          toast.error(result.error);
        }
        return;
      }
      versionRef.current = result.data.version;
      lastSavedRef.current = serialized;
      // Only mark "saved" if no newer changes happened while saving.
      if (JSON.stringify(schemaRef.current) === serialized) {
        setSaveState("saved");
      } else {
        setSaveState("dirty");
      }
    });
  }

  function handlePublish() {
    if (isPending || saveState === "saving" || saveState === "conflict") return;

    // El borrador actual viaja con la publicación: no hace falta esperar al
    // autosave, pero la versión optimista evita pisar otra sesión.
    const current = schemaRef.current;
    const serialized = JSON.stringify(current);

    startPublishing(async () => {
      const result = await publishForm({
        formId: form.id,
        schema: current,
        version: versionRef.current,
      });

      if (!result.ok) {
        if (result.conflict) setSaveState("conflict");
        toast.error(result.error);
        return;
      }

      versionRef.current = result.data.updatedAt;
      lastSavedRef.current = serialized;
      setSaveState(
        JSON.stringify(schemaRef.current) === serialized ? "saved" : "dirty",
      );
      toast.success(`Formulario publicado (v${result.data.formVersion}).`);
      router.refresh();
    });
  }

  function handleUnpublish() {
    if (isPending || saveState === "saving") return;

    startPublishing(async () => {
      const result = await unpublishForm({ formId: form.id });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Formulario despublicado.");
      router.refresh();
    });
  }

  useEffect(() => {
    if (saveState !== "dirty" || isPublishing) return;
    const timer = window.setTimeout(() => {
      persistCurrentSchema();
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema, saveState, isPublishing]);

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
    const removed = fields.find((field) => field.id === fieldId);
    removeField(fieldId);

    if (removed) {
      toast("Campo eliminado", {
        description: removed.label,
        action: { label: "Deshacer", onClick: () => undo() },
      });
    }
  }

  function handleChangeField(fieldId: string, patch: FieldPatch) {
    updateField(fieldId, patch);
  }

  function handleAddRule(rule: Omit<ConditionRule, "id"> & { id?: string }) {
    addRule(rule);
  }

  function handleUpdateRule(ruleId: string, patch: RulePatch) {
    updateRule(ruleId, patch);
  }

  function handleRemoveRule(ruleId: string) {
    removeRule(ruleId);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    if (activeData?.kind === "catalog") {
      const target = resolveCatalogTarget(over, schema);
      if (target) {
        addField(activeData.fieldType as FieldType, target);
      }
      return;
    }

    if (active.id === over.id) return;
    // Soltar una fila fuera de otra fila (p. ej. sobre el lienzo) no reordena.
    if (over.data.current?.kind === "canvas") return;

    moveField(String(active.id), String(over.id));
  }

  const saveLabel =
    isPublishing
      ? "Publicando..."
      : saveState === "saving" || isPending
        ? "Guardando..."
        : saveState === "dirty"
          ? "Cambios sin guardar"
          : saveState === "conflict"
            ? "Cambios en otra sesión"
            : saveState === "error"
              ? "Error al guardar"
              : "Guardado";

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 rounded-xl border bg-card/95 px-5 py-4 surface-glow backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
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
            {saveState === "saving" || isPending || isPublishing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : saveState === "saved" || saveState === "idle" ? (
              <Check className="size-3.5" />
            ) : null}
            {saveLabel}
          </span>
          {saveState === "conflict" ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => window.location.reload()}
            >
              Recargar
            </Button>
          ) : null}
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
          <PreviewFormDialog schema={schema} />
          <WebhookDialog formId={form.id} />
          <Button
            type="button"
            size="sm"
            variant="outline"
            title="Descargar esquema del formulario en JSON"
            onClick={() => {
              const blob = new Blob([JSON.stringify(schema, null, 2)], {
                type: "application/json;charset=utf-8",
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${form.slug}-schema.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="size-4" />
            JSON
          </Button>
          <PublicationControls
            status={form.status}
            slug={form.slug}
            publishedVersion={form.publishedVersion}
            pending={isPublishing || isPending || saveState === "saving"}
            onPublish={handlePublish}
            onUnpublish={handleUnpublish}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={persistCurrentSchema}
            disabled={
              isPublishing ||
              saveState === "saving" ||
              isPending ||
              saveState === "idle" ||
              saveState === "saved" ||
              saveState === "conflict"
            }
          >
            Guardar
          </Button>
        </div>
      </header>

      <PagesBar />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <section className={PANEL_CLASS} aria-label="Campos">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Campos</h2>
            <p className="text-xs text-muted-foreground">
              Haz clic o arrastra un campo al lienzo.
            </p>
          </div>
          <div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
            {categories.map((category) => (
              <div key={category.category} className="flex flex-col gap-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {category.label}
                </p>
                <div className="flex flex-col gap-2">
                  {category.items.map((item) => (
                    <CatalogFieldButton
                      key={item.type}
                      item={item}
                      onAdd={() => handleAddField(item.type)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={PANEL_CLASS} aria-label="Lienzo">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Lienzo</h2>
            <p className="text-xs text-muted-foreground">
              Suelta campos aquí y arrástralos para reordenarlos.
            </p>
          </div>
          <div
            ref={setCanvasRef}
            className={`flex flex-1 flex-col gap-3 p-4 transition-colors ${
              isOver ? "bg-primary/5" : ""
            }`}
          >
            {fields.length === 0 ? (
              <div
                className={`flex flex-1 items-center justify-center rounded-lg border border-dashed p-8 text-center transition-colors ${
                  isOver ? "border-primary bg-primary/5" : "border-border/80"
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                    <Plus className="size-5" />
                  </span>
                  <p className="font-medium">Empieza añadiendo un campo</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Haz clic en un tipo del panel izquierdo o arrástralo hasta aquí.
                  </p>
                </div>
              </div>
            ) : (
              <SortableContext items={fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
                <ul className="flex flex-col gap-2">
                  {fields.map((field) => (
                    <SortableFieldRow
                      key={field.id}
                      field={field}
                      selected={field.id === selectedFieldId}
                      onSelect={selectField}
                      onRemove={handleRemoveField}
                    />
                  ))}
                </ul>
              </SortableContext>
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
            scheme={schema}
            rules={schema.rules ?? []}
            onChange={handleChangeField}
            onRemove={handleRemoveField}
            onAddRule={handleAddRule}
            onUpdateRule={handleUpdateRule}
            onRemoveRule={handleRemoveRule}
          />
        </section>
        </div>
      </DndContext>

      <EditFormDetailsDialog
        formId={form.id}
        currentTitle={form.title}
        currentDescription={form.description}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onSaved={(version) => {
          versionRef.current = version;
        }}
      />
    </div>
  );
}

