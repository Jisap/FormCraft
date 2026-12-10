"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import { FieldPreview } from "@/features/builder/components/field-preview";
import { getFieldDefinition } from "@/features/builder/registry";
import type { FormField } from "@/lib/validations/form-schema";

type SortableFieldRowProps = {
  field: FormField;
  selected: boolean;
  onSelect: (id: string) => void;
};

export function SortableFieldRow({
  field,
  selected,
  onSelect,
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
        className={`flex items-start gap-2 rounded-lg border px-2 py-2 transition-colors ${
          selected
            ? "border-primary bg-primary/5 ring-1 ring-primary/20"
            : "bg-background hover:bg-muted/50"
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
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onSelect(field.id);
            }}
            className="flex w-full items-start justify-between gap-3 text-left"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{field.label}</span>
              <span className="block text-xs text-muted-foreground">{definition.label}</span>
            </span>
            {field.required ? (
              <span className="shrink-0 text-xs text-muted-foreground">Obligatorio</span>
            ) : null}
          </button>
          <div className="mt-2">
            <FieldPreview field={field} />
          </div>
        </div>
      </div>
    </li>
  );
}
