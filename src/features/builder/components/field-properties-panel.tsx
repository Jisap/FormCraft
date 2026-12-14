"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RuleBuilder } from "@/features/builder/components/rule-builder";
import { getFieldDefinition } from "@/features/builder/registry";
import {
  createOption,
  type FieldPatch,
  type RulePatch,
} from "@/features/builder/schema-ops";
import type { ConditionRule } from "@/lib/validations/form-schema";
import type { FormField, FormSchema } from "@/lib/validations/form-schema";

type FieldPropertiesPanelProps = {
  field: FormField | null;
  scheme: FormSchema;
  rules: ConditionRule[];
  onChange: (fieldId: string, patch: FieldPatch) => void;
  onRemove: (fieldId: string) => void;
  onAddRule: (rule: Omit<ConditionRule, "id"> & { id?: string }) => void;
  onUpdateRule: (ruleId: string, patch: RulePatch) => void;
  onRemoveRule: (ruleId: string) => void;
};

export function FieldPropertiesPanel({
  field,
  scheme,
  rules,
  onChange,
  onRemove,
  onAddRule,
  onUpdateRule,
  onRemoveRule,
}: FieldPropertiesPanelProps) {
  if (!field) {
    return (
      <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
        <p>Selecciona un campo para ver sus propiedades.</p>
      </div>
    );
  }

  const definition = getFieldDefinition(field.type);
  const placeholder =
    typeof field.settings.placeholder === "string" ? field.settings.placeholder : "";
  const content = typeof field.settings.content === "string" ? field.settings.content : "";
  const defaultValue = typeof field.settings.value === "string" ? field.settings.value : "";

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="field-label">Etiqueta</Label>
        <Input
          id="field-label"
          value={field.label}
          onChange={(event) => onChange(field.id, { label: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="field-description">Descripción (opcional)</Label>
        <Textarea
          id="field-description"
          value={field.description ?? ""}
          onChange={(event) => onChange(field.id, { description: event.target.value })}
          rows={3}
        />
      </div>

      {definition.supportsRequired ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
          <div>
            <Label htmlFor="field-required">Obligatorio</Label>
            <p className="text-xs text-muted-foreground">Exigir respuesta para continuar.</p>
          </div>
          <Switch
            id="field-required"
            checked={field.required}
            onCheckedChange={(checked) => onChange(field.id, { required: checked })}
          />
        </div>
      ) : null}

      {"placeholder" in field.settings ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="field-placeholder">Placeholder</Label>
          <Input
            id="field-placeholder"
            value={placeholder}
            onChange={(event) => onChange(field.id, { placeholder: event.target.value })}
          />
        </div>
      ) : null}

      {field.type === "info" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="field-content">Contenido</Label>
          <Textarea
            id="field-content"
            value={content}
            onChange={(event) => onChange(field.id, { content: event.target.value })}
            rows={4}
          />
        </div>
      ) : null}

      {field.type === "hidden" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="field-default-value">Valor</Label>
          <Input
            id="field-default-value"
            value={defaultValue}
            onChange={(event) => onChange(field.id, { defaultValue: event.target.value })}
          />
        </div>
      ) : null}

      {definition.supportsOptions ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label>Opciones</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                onChange(field.id, {
                  options: [...(field.options ?? []), createOption(`Opción ${(field.options?.length ?? 0) + 1}`)],
                })
              }
            >
              <Plus className="size-4" />
              Añadir
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            {(field.options ?? []).map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <Input
                  aria-label={`Opción ${index + 1}`}
                  value={option.label}
                  onChange={(event) => {
                    const nextOptions = (field.options ?? []).map((current) =>
                      current.id === option.id
                        ? { ...current, label: event.target.value, value: event.target.value }
                        : current,
                    );
                    onChange(field.id, { options: nextOptions });
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Eliminar opción ${index + 1}`}
                  disabled={(field.options?.length ?? 0) <= 1}
                  onClick={() =>
                    onChange(field.id, {
                      options: (field.options ?? []).filter((current) => current.id !== option.id),
                    })
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <Separator />

      <RuleBuilder
        field={field}
        scheme={scheme}
        rules={rules}
        onAddRule={onAddRule}
        onUpdateRule={onUpdateRule}
        onRemoveRule={onRemoveRule}
      />

      <div className="mt-auto border-t pt-4">
        <p className="mb-2 break-all font-mono text-[11px] text-muted-foreground">id: {field.id}</p>
        <Button variant="destructive" size="sm" onClick={() => onRemove(field.id)}>
          Eliminar campo
        </Button>
      </div>
    </div>
  );
}
