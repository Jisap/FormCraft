import { describe, expect, it } from "vitest";

import {
  evaluateRule,
  getHiddenFieldIds,
  isFieldHidden,
} from "@/lib/validations/condition-engine";
import type { ConditionRule } from "@/lib/validations/form-schema";

function rule(overrides: Partial<ConditionRule> = {}): ConditionRule {
  return {
    id: "rule_1",
    sourceField: "source",
    operator: "equals",
    value: "Si",
    action: "hide",
    targetField: "target",
    ...overrides,
  };
}

describe("evaluateRule", () => {
  it("equals: coincidencia exacta", () => {
    expect(evaluateRule(rule({ operator: "equals", value: "Si" }), { source: "Si" })).toBe(true);
    expect(evaluateRule(rule({ operator: "equals", value: "Si" }), { source: "No" })).toBe(false);
  });

  it("not_equals: diferencia", () => {
    expect(evaluateRule(rule({ operator: "not_equals", value: "Si" }), { source: "No" })).toBe(true);
    expect(evaluateRule(rule({ operator: "not_equals", value: "Si" }), { source: "Si" })).toBe(false);
  });

  it("contains / not_contains (sensible a mayúsculas)", () => {
    expect(evaluateRule(rule({ operator: "contains", value: "Form" }), { source: "FormCraft" })).toBe(true);
    expect(evaluateRule(rule({ operator: "contains", value: "form" }), { source: "FormCraft" })).toBe(false);
    expect(evaluateRule(rule({ operator: "not_contains", value: "form" }), { source: "FormCraft" })).toBe(true);
    expect(evaluateRule(rule({ operator: "not_contains", value: "Form" }), { source: "FormCraft" })).toBe(false);
  });

  it("greater_than / less_than compara por número, incluso strings numéricos", () => {
    expect(evaluateRule(rule({ operator: "greater_than", value: 5 }), { source: "42" })).toBe(true);
    expect(evaluateRule(rule({ operator: "greater_than", value: 5 }), { source: "3" })).toBe(false);
    expect(evaluateRule(rule({ operator: "less_than", value: 5 }), { source: "3" })).toBe(true);
    expect(evaluateRule(rule({ operator: "less_than", value: 5 }), { source: "42" })).toBe(false);
    // No numérico: nunca se cumple.
    expect(evaluateRule(rule({ operator: "greater_than", value: 5 }), { source: "abc" })).toBe(false);
  });

  it("is_empty / is_not_empty con valores ausentes, vacíos y arrays", () => {
    expect(evaluateRule(rule({ operator: "is_empty" }), {})).toBe(true);
    expect(evaluateRule(rule({ operator: "is_empty" }), { source: undefined })).toBe(true);
    expect(evaluateRule(rule({ operator: "is_empty" }), { source: null })).toBe(true);
    expect(evaluateRule(rule({ operator: "is_empty" }), { source: "" })).toBe(true);
    expect(evaluateRule(rule({ operator: "is_empty" }), { source: "   " })).toBe(true);
    expect(evaluateRule(rule({ operator: "is_empty" }), { source: "Si" })).toBe(false);
    expect(evaluateRule(rule({ operator: "is_not_empty" }), { source: [] })).toBe(false);
    expect(evaluateRule(rule({ operator: "is_not_empty" }), { source: ["a"] })).toBe(true);
  });

  it("checkbox: equals contra un valor seleccionado del array", () => {
    expect(
      evaluateRule(rule({ operator: "equals", value: "design" }), { source: ["design", "code"] }),
    ).toBe(false);
    expect(
      evaluateRule(rule({ operator: "not_equals", value: "diseño" }), { source: ["design", "code"] }),
    ).toBe(true);
  });
});

describe("getHiddenFieldIds", () => {
  it("oculta el objetivo cuando se cumple la regla hide", () => {
    const hidden = getHiddenFieldIds([rule()], { source: "Si" });
    expect(hidden.has("target")).toBe(true);
  });

  it("no oculta cuando no se cumple la condición", () => {
    const hidden = getHiddenFieldIds([rule()], { source: "No" });
    expect(hidden.has("target")).toBe(false);
  });

  it("muestra gana a ocultar para el mismo objetivo", () => {
    const rules: ConditionRule[] = [
      rule({ action: "hide", targetField: "target" }),
      rule({ id: "rule_2", action: "show", targetField: "target" }),
    ];
    const hidden = getHiddenFieldIds(rules, { source: "Si" });
    expect(hidden.has("target")).toBe(false);
  });

  it("solo se muestra cuando se cumple la condición show", () => {
    const rules: ConditionRule[] = [
      rule({ id: "rule_2", action: "show", targetField: "target" }),
    ];
    expect(getHiddenFieldIds(rules, { source: "Si" }).has("target")).toBe(false);
    expect(getHiddenFieldIds(rules, { source: "No" }).has("target")).toBe(true);
  });

  it("múltiples reglas sobre distintos objetivos", () => {
    const rules: ConditionRule[] = [
      rule(),
      rule({ id: "rule_2", action: "hide", targetField: "otro", value: "No" }),
    ];
    const hidden = getHiddenFieldIds(rules, { source: "Si" });
    expect(hidden.has("target")).toBe(true);
    expect(hidden.has("otro")).toBe(false);
  });

  it("reglas vacías no ocultan nada", () => {
    expect(getHiddenFieldIds([], { source: "Si" }).size).toBe(0);
  });
});

describe("isFieldHidden", () => {
  it("refleja el estado de ocultación de un campo concreto", () => {
    expect(isFieldHidden("target", [rule()], { source: "Si" })).toBe(true);
    expect(isFieldHidden("target", [rule()], { source: "No" })).toBe(false);
    expect(isFieldHidden("otro", [rule()], { source: "Si" })).toBe(false);
  });
});
