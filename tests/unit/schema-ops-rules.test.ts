import { describe, expect, it } from "vitest";

import { formSchema, type FormSchema } from "@/lib/validations/form-schema";
import { createField } from "@/features/builder/registry";
import {
  addRuleToSchema,
  removeRuleFromSchema,
  updateRuleInSchema,
} from "@/features/builder/schema-ops";

const baseSchema: FormSchema = formSchema.parse({
  schemaVersion: 1,
  title: "Prueba",
  pages: [
    {
      id: "page_1",
      title: "Página 1",
      fields: [{ ...createField("text"), id: "source", label: "Origen" }],
    },
  ],
});

describe("schema ops: rules", () => {
  it("añade una regla con id autogenerado y mantiene el esquema válido", () => {
    const { schema, createdRuleId } = addRuleToSchema(baseSchema, {
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });

    expect(createdRuleId).toMatch(/^rule_/);
    expect(schema.rules).toHaveLength(1);
    expect(schema.rules[0]?.id).toBe(createdRuleId);
    expect(formSchema.safeParse(schema).success).toBe(true);
  });

  it("respeta el id explícito de la regla", () => {
    const { schema } = addRuleToSchema(baseSchema, {
      id: "rule_explicito",
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
    expect(schema.rules[0]?.id).toBe("rule_explicito");
  });

  it("elimina una regla por id", () => {
    const { schema: withRule, createdRuleId } = addRuleToSchema(baseSchema, {
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
    const next = removeRuleFromSchema(withRule, createdRuleId);
    expect(next.rules).toHaveLength(0);
  });

  it("no falla al eliminar una regla que no existe", () => {
    const next = removeRuleFromSchema(baseSchema, "rule_inexistente");
    expect(next.rules).toEqual([]);
  });

  it("actualiza campos de una regla existente", () => {
    const { schema: withRule, createdRuleId } = addRuleToSchema(baseSchema, {
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
    const next = updateRuleInSchema(withRule, createdRuleId, {
      operator: "not_equals",
      action: "show",
      targetField: "otro",
    });
    const rule = next.rules.find((r) => r.id === createdRuleId);
    expect(rule?.operator).toBe("not_equals");
    expect(rule?.action).toBe("show");
    expect(rule?.targetField).toBe("otro");
    expect(rule?.sourceField).toBe("source");
    expect(rule?.value).toBe("Si");
  });

  it("no modifica nada al actualizar una regla que no existe", () => {
    const next = updateRuleInSchema(baseSchema, "rule_inexistente", {
      action: "show",
    });
    expect(next.rules).toEqual(baseSchema.rules);
  });
});
