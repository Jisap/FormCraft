"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FieldPreview } from "@/features/builder/components/field-preview";
import { getFieldDefinition } from "@/features/builder/registry";
import type { FormField } from "@/lib/validations/form-schema";

type SortableFieldRowProps = {
  field: FormField;
  selected: boolean;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
};

export function SortableFieldRow({
  field,
  selected,
  onSelect,
  onRemove,
}: SortableFieldRowProps) {
  const definition = getFieldDefinition(field.type);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li ref={setNodeRef} style={style}>
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-all ${
          selected
            ? "border-primary bg-primary/5 shadow-xs ring-2 ring-primary/15"
            : "bg-card hover:border-primary/30 hover:bg-muted/30"
        } ${isDragging ? "opacity-60" : ""}`}
        onClick={() => onSelect(field.id)}
      >
        <button
          type="button"
          className="mt-0.5 shrink-0 cursor-grab rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
          aria-label={`Reordenar ${field.label}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(field.id);
              }}
              className="flex min-w-0 flex-1 items-start justify-between gap-3 text-left"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{field.label}</span>
                <span className="block text-xs text-muted-foreground">{definition.label}</span>
              </span>
              {field.required ? (
                <span className="shrink-0 text-xs text-muted-foreground">Obligatorio</span>
              ) : null}
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="shrink-0 text-muted-foreground hover:text-destructive"
              aria-label={`Eliminar ${field.label}`}
              title="Eliminar campo"
              onClick={(event) => {
                event.stopPropagation();
                onRemove(field.id);
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
          <div className="mt-2">
            <FieldPreview field={field} />
          </div>
        </div>
      </div>
    </li>
  );
}
