import type {
  ConditionAction,
  ConditionOperator,
  ConditionRule,
} from "@/lib/validations/form-schema";

type Values = Record<string, unknown>;

/**
 * Motor determinista de reglas condicionales.
 *
 * Evalúa reglas `show`/`hide` sobre los valores actuales del formulario.
 * Es puro: no depende del renderer, de Zustand ni del DOM, por lo que puede
 * probarse aisladamente y reutilizarse tanto en el builder como en el
 * renderer y en futuros endpoints de validación.
 *
 * Reglas de visibilidad:
 * - Un campo empieza visible.
 * - Cualquier regla `hide` cuya condición se cumple oculta su objetivo.
 * - Cualquier regla `show` cuya condición se cumple muestra su objetivo.
 * - Si ambas se cumplen para el mismo objetivo, `show` gana a `hide`.
 */

/**
 * Devuelve el valor actual de un campo. Un campo sin respuesta se trata como
 * vacío (is_empty) en lugar de fallar.
 */
function readValue(values: Values, fieldId: string): unknown {
  return values[fieldId];
}

function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function asNumber(value: unknown): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return null;
  if (typeof value === "number") return Number.isNaN(value) ? null : value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") return null;
    const n = Number(trimmed);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

function valuesEqual(actual: unknown, expected: unknown): boolean {
  if (actual === expected) return true;
  const na = asNumber(actual);
  const nb = asNumber(expected);
  if (na !== null && nb !== null) return na === nb;
  return String(actual) === String(expected);
}

function compare(
  operator: ConditionOperator,
  actual: unknown,
  expected: unknown,
): boolean {
  switch (operator) {
    case "equals":
      return valuesEqual(actual, expected);
    case "not_equals":
      return !valuesEqual(actual, expected);
    case "contains":
      return (
        typeof actual === "string" &&
        typeof expected === "string" &&
        actual.includes(expected)
      );
    case "not_contains":
      return (
        typeof actual !== "string" ||
        typeof expected !== "string" ||
        !actual.includes(expected)
      );
    case "greater_than": {
      const a = asNumber(actual);
      const b = asNumber(expected);
      return a !== null && b !== null && a > b;
    }
    case "less_than": {
      const a = asNumber(actual);
      const b = asNumber(expected);
      return a !== null && b !== null && a < b;
    }
    case "is_empty":
      return isEmptyValue(actual);
    case "is_not_empty":
      return !isEmptyValue(actual);
  }
}

/**
 * Evalúa una regla individual contra los valores actuales.
 */
export function evaluateRule(rule: ConditionRule, values: Values): boolean {
  const actual = readValue(values, rule.sourceField);
  return compare(rule.operator, actual, rule.value);
}

/**
 * Devuelve los identificadores de los campos objetivo que deben ocultarse
 * dadas las reglas y los valores actuales.
 *
 * Semántica:
 * - Un campo empieza visible salvo que sea objetivo de una regla.
 * - Una regla `hide` cuya condición se cumple oculta su objetivo.
 * - Una regla `show` cuyo condición se cumple muestra su objetivo (gana a
 *   `hide` si ambas coinciden).
 * - Un campo objetivo de reglas `show` permanece oculto hasta que alguna de
 *   ellas se cumpla.
 */
export function getHiddenFieldIds(
  rules: readonly ConditionRule[],
  values: Values,
): Set<string> {
  const hiddenByHide = new Set<string>();
  const shown = new Set<string>();
  const showTargets = new Set<string>();

  for (const rule of rules) {
    if (rule.action === "show") {
      showTargets.add(rule.targetField);
    }
    if (!evaluateRule(rule, values)) continue;
    if (rule.action === "hide") {
      hiddenByHide.add(rule.targetField);
    } else if (rule.action === "show") {
      shown.add(rule.targetField);
    }
  }

  const hidden = new Set<string>();

  // Las reglas `hide` que coinciden ocultan, salvo que una `show` coincidente
  // sobre el mismo campo las anule.
  for (const fieldId of hiddenByHide) {
    if (!shown.has(fieldId)) {
      hidden.add(fieldId);
    }
  }

  // Los objetivos de reglas `show` permanecen ocultos hasta que se revelen.
  for (const fieldId of showTargets) {
    if (!shown.has(fieldId)) {
      hidden.add(fieldId);
    }
  }

  return hidden;
}

/**
 * Indica si un campo concreto debe estar oculto según las reglas y valores.
 */
export function isFieldHidden(
  fieldId: string,
  rules: readonly ConditionRule[],
  values: Values,
): boolean {
  return getHiddenFieldIds(rules, values).has(fieldId);
}
