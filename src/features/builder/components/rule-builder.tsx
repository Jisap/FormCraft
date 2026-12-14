"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { RulePatch } from "@/features/builder/schema-ops";
import {
  CONDITION_ACTIONS,
  CONDITION_OPERATORS,
  type ConditionRule,
} from "@/lib/validations/form-schema";
import type { FieldType, FormField, FormSchema } from "@/lib/validations/form-schema";

type RuleBuilderProps = {
  /** Campo seleccionado en el lienzo: objetivo de las reglas que se gestionan. */
  field: FormField | null;
  scheme: FormSchema;
  /** Todas las reglas del esquema; se muestran las que apuntan a `field`. */
  rules: ConditionRule[];
  onAddRule: (rule: Omit<ConditionRule, "id"> & { id?: string }) => void;
  onUpdateRule: (ruleId: string, patch: RulePatch) => void;
  onRemoveRule: (ruleId: string) => void;
};

const SOURCE_FIELD_TYPES: FieldType[] = [
  "text",
  "textarea",
  "email",
  "number",
  "tel",
  "url",
  "select",
  "radio",
  "checkbox",
  "date",
  "time",
  "hidden",
];

function isSourceField(field: FormField): boolean {
  return SOURCE_FIELD_TYPES.includes(field.type);
}

function needsValueInput(operator: string): boolean {
  return operator !== "is_empty" && operator !== "is_not_empty";
}

function ruleRowClassName(index: number, total: number): string {
  return `flex flex-col gap-2 py-2 ${index < total - 1 ? "border-b border-border" : ""}`;
}

export function RuleBuilder({
  field,
  scheme,
  rules,
  onAddRule,
  onUpdateRule,
  onRemoveRule,
}: RuleBuilderProps) {
  const targetId = field?.id ?? "";
  const ownRules = rules.filter((rule) => rule.targetField === targetId);
  const sourceFields = (scheme.pages ?? [])
    .flatMap((page) => page.fields)
    .filter((source) => isSourceField(source) && source.id !== targetId);

  const [draft, setDraft] = useState({
    sourceField: sourceFields[0]?.id ?? "",
    operator: CONDITION_OPERATORS[0],
    value: "",
    action: CONDITION_ACTIONS[0],
  });

  const hasSources = sourceFields.length > 0;

  function handleAddRule() {
    if (!hasSources || !draft.sourceField) return;
    onAddRule({
      sourceField: draft.sourceField,
      operator: draft.operator,
      value: needsValueInput(draft.operator) ? draft.value : undefined,
      action: draft.action,
      targetField: targetId,
    });
    setDraft({
      sourceField: sourceFields[0]?.id ?? "",
      operator: CONDITION_OPERATORS[0],
      value: "",
      action: CONDITION_ACTIONS[0],
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="rule-builder-title">Reglas condicionales</Label>
        <p className="text-xs text-muted-foreground">
          Oculta o muestra este campo según el valor de otro campo.
        </p>
      </div>

      {!field ? (
        <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
          <p>Selecciona un campo para configurar sus reglas.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <Label htmlFor="rule-source-field">Campo de origen</Label>
            <select
              id="rule-source-field"
              value={draft.sourceField}
              onChange={(event) => setDraft({ ...draft, sourceField: event.target.value })}
              disabled={!hasSources}
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {!hasSources ? (
                <option>No hay campos de origen disponibles</option>
              ) : (
                sourceFields.map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.label}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="rule-operator">Condición</Label>
            <select
              id="rule-operator"
              value={draft.operator}
              onChange={(event) =>
                setDraft({ ...draft, operator: event.target.value as typeof draft.operator })
              }
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
            >
              {CONDITION_OPERATORS.map((operator) => (
                <option key={operator} value={operator}>
                  {operator}
                </option>
              ))}
            </select>
          </div>

          {needsValueInput(draft.operator) ? (
            <div className="flex flex-col gap-1">
              <Label htmlFor="rule-value">Valor</Label>
              <Input
                id="rule-value"
                value={draft.value}
                onChange={(event) => setDraft({ ...draft, value: event.target.value })}
                placeholder="Escribe un valor"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <Label htmlFor="rule-action">Acción</Label>
            <select
              id="rule-action"
              value={draft.action}
              onChange={(event) =>
                setDraft({ ...draft, action: event.target.value as typeof draft.action })
              }
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
            >
              {CONDITION_ACTIONS.map((action) => (
                <option key={action} value={action}>
                  {action === "hide" ? "Ocultar campo" : "Mostrar campo"}
                </option>
              ))}
            </select>
          </div>

          <Button type="button" size="sm" onClick={handleAddRule} disabled={!hasSources}>
            <Plus className="size-4 shrink-0" />
            Añadir regla
          </Button>
        </div>
      )}

      <div className="border rounded-lg">
        {ownRules.length === 0 ? (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            Sin reglas condicionales para este campo.
          </div>
        ) : (
          ownRules.map((rule, index) => (
            <div key={rule.id} className={ruleRowClassName(index, ownRules.length)}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <select
                  aria-label={`Origen de la regla ${index + 1}`}
                  value={rule.sourceField}
                  onChange={(event) =>
                    onUpdateRule(rule.id, {
                      sourceField: event.target.value,
                    })
                  }
                  className="h-9 min-w-[120px] rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {sourceFields.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={`Condición de la regla ${index + 1}`}
                  value={rule.operator}
                  onChange={(event) =>
                    onUpdateRule(rule.id, {
                      operator: event.target.value as ConditionRule["operator"],
                    })
                  }
                  className="h-9 min-w-[120px] rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {CONDITION_OPERATORS.map((operator) => (
                    <option key={operator} value={operator}>
                      {operator}
                    </option>
                  ))}
                </select>
                {needsValueInput(rule.operator) ? (
                  <Input
                    aria-label={`Valor de la regla ${index + 1}`}
                    value={typeof rule.value === "string" ? rule.value : ""}
                    onChange={(event) =>
                      onUpdateRule(rule.id, { value: event.target.value })
                    }
                    className="h-9 min-w-[120px] rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                  />
                ) : null}
                <select
                  aria-label={`Acción de la regla ${index + 1}`}
                  value={rule.action}
                  onChange={(event) =>
                    onUpdateRule(rule.id, {
                      action: event.target.value as ConditionRule["action"],
                    })
                  }
                  className="h-9 min-w-[120px] rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {CONDITION_ACTIONS.map((action) => (
                    <option key={action} value={action}>
                      {action === "hide" ? "Ocultar campo" : "Mostrar campo"}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-label={`Eliminar regla ${index + 1}`}
                  onClick={() => onRemoveRule(rule.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
