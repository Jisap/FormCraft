import { describe, expect, it } from "vitest";

import { formSchema, type FormSchema } from "@/lib/validations/form-schema";
import { createBuilderStore } from "@/stores/builder-store";

const baseSchema: FormSchema = formSchema.parse({
  schemaVersion: 1,
  title: "Prueba",
  pages: [{ id: "page_1", title: "Página 1", fields: [] }],
});

describe("builder store: rules", () => {
  it("añade una regla al esquema y registra un paso de historial", () => {
    const store = createBuilderStore("form_1", baseSchema);
    const ruleId = store.getState().addRule({
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });

    expect(ruleId).toBeTruthy();
    expect(store.getState().schema.rules).toHaveLength(1);
    expect(store.getState().schema.rules[0]?.id).toBe(ruleId);
    expect(store.getState().past).toHaveLength(1);
    expect(formSchema.safeParse(store.getState().schema).success).toBe(true);
  });

  it("elimina una regla por id", () => {
    const store = createBuilderStore("form_1", baseSchema);
    const ruleId = store.getState().addRule({
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
    store.getState().removeRule(ruleId);
    expect(store.getState().schema.rules).toHaveLength(0);
    expect(store.getState().past).toHaveLength(2);
  });

  it("actualiza los campos de una regla existente", () => {
    const store = createBuilderStore("form_1", baseSchema);
    const ruleId = store.getState().addRule({
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
    store.getState().updateRule(ruleId, { action: "show", value: "No" });
    const rule = store.getState().schema.rules.find((r) => r.id === ruleId);
    expect(rule?.action).toBe("show");
    expect(rule?.value).toBe("No");
    expect(rule?.operator).toBe("equals");
    expect(rule?.targetField).toBe("target");
  });

  it("deshace y rehace cambios de reglas", () => {
    const store = createBuilderStore("form_1", baseSchema);
    const ruleId = store.getState().addRule({
      sourceField: "source",
      operator: "equals",
      value: "Si",
      action: "hide",
      targetField: "target",
    });
    store.getState().undo();
    expect(store.getState().schema.rules).toHaveLength(0);
    store.getState().redo();
    expect(store.getState().schema.rules).toHaveLength(1);
    expect(store.getState().schema.rules[0]?.id).toBe(ruleId);
  });
});
