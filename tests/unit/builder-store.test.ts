import { afterEach, describe, expect, it, vi } from "vitest";

import { formSchema, type FormSchema } from "@/lib/validations/form-schema";
import { createBuilderStore } from "@/stores/builder-store";

const baseSchema: FormSchema = formSchema.parse({
  schemaVersion: 1,
  title: "Prueba",
  pages: [{ id: "page_1", title: "Página 1", fields: [] }],
});

function createStore(schema: FormSchema = baseSchema) {
  return createBuilderStore("form_1", schema);
}

function fieldLabels(schema: FormSchema): string[] {
  return schema.pages[0]?.fields.map((field) => field.label) ?? [];
}

afterEach(() => {
  vi.useRealTimers();
});

describe("builder store", () => {
  it("añade un campo, lo selecciona y permite deshacer y rehacer", () => {
    const store = createStore();

    const fieldId = store.getState().addField("text");
    expect(fieldId).toBeTruthy();
    expect(store.getState().selectedFieldId).toBe(fieldId);
    expect(store.getState().past).toHaveLength(1);

    store.getState().undo();
    expect(store.getState().schema.pages[0]?.fields).toHaveLength(0);
    expect(store.getState().future).toHaveLength(1);

    store.getState().redo();
    expect(store.getState().schema.pages[0]?.fields).toHaveLength(1);
    expect(store.getState().schema.pages[0]?.fields[0]?.id).toBe(fieldId);
  });

  it("agrupa ediciones rápidas del mismo campo en un solo paso", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const store = createStore();
    const fieldId = store.getState().addField("text")!;

    store.getState().updateField(fieldId, { label: "A" });
    vi.setSystemTime(200);
    store.getState().updateField(fieldId, { label: "AB" });

    // Paso 1: alta del campo. Paso 2: ambas ediciones de etiqueta fusionadas.
    expect(store.getState().past).toHaveLength(2);
    expect(fieldLabels(store.getState().schema)).toEqual(["AB"]);

    store.getState().undo();
    expect(fieldLabels(store.getState().schema)).toEqual(["Texto corto"]);
  });

  it("separa ediciones de controles distintos", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const store = createStore();
    const fieldId = store.getState().addField("text")!;

    store.getState().updateField(fieldId, { label: "Nombre" });
    store.getState().updateField(fieldId, { description: "Tu nombre" });

    expect(store.getState().past).toHaveLength(3);
  });

  it("descarta el historial de rehacer al introducir un cambio nuevo", () => {
    const store = createStore();
    store.getState().addField("text");
    store.getState().undo();
    expect(store.getState().future).toHaveLength(1);

    store.getState().addField("email");
    expect(store.getState().future).toHaveLength(0);
  });

  it("limpia la selección al eliminar el campo seleccionado", () => {
    const store = createStore();
    const fieldId = store.getState().addField("text")!;
    expect(store.getState().selectedFieldId).toBe(fieldId);

    store.getState().removeField(fieldId);
    expect(store.getState().selectedFieldId).toBeNull();
    expect(store.getState().schema.pages[0]?.fields).toHaveLength(0);
  });

  it("reordena campos y deshace el movimiento", () => {
    const store = createStore();
    const first = store.getState().addField("text")!;
    const second = store.getState().addField("email")!;

    store.getState().moveField(second, first);
    expect(store.getState().schema.pages[0]?.fields.map((field) => field.id)).toEqual([
      second,
      first,
    ]);

    store.getState().undo();
    expect(store.getState().schema.pages[0]?.fields.map((field) => field.id)).toEqual([
      first,
      second,
    ]);
  });

  it("ignora páginas inexistentes al cambiar de página activa", () => {
    const store = createStore();
    store.getState().selectPage("page_inexistente");
    expect(store.getState().activePageId).toBe("page_1");
  });

  it("sincroniza título y descripción sin añadir al historial", () => {
    const store = createStore();
    store.getState().applyFormDetails("Nuevo título", "Nueva descripción");

    expect(store.getState().schema.title).toBe("Nuevo título");
    expect(store.getState().schema.description).toBe("Nueva descripción");
    expect(store.getState().past).toHaveLength(0);

    store.getState().applyFormDetails("Otro título", "  ");
    expect(store.getState().schema.title).toBe("Otro título");
    expect(store.getState().schema.description).toBeUndefined();
  });

  it("crea una página, la activa y deshace el alta", () => {
    const store = createStore();
    const pageId = store.getState().addPage();

    expect(store.getState().schema.pages).toHaveLength(2);
    expect(store.getState().activePageId).toBe(pageId);
    expect(store.getState().selectedFieldId).toBeNull();

    store.getState().undo();
    expect(store.getState().schema.pages).toHaveLength(1);
    expect(store.getState().activePageId).toBe("page_1");
  });

  it("renombra y reordena páginas", () => {
    const store = createStore();
    const pageId = store.getState().addPage("Segunda");

    store.getState().renamePage(pageId, "Contacto");
    expect(store.getState().schema.pages[1]?.title).toBe("Contacto");

    store.getState().movePage(pageId, "up");
    expect(store.getState().schema.pages[0]?.id).toBe(pageId);

    store.getState().undo();
    expect(store.getState().schema.pages[1]?.id).toBe(pageId);
  });

  it("elimina la página activa y activa la primera restante", () => {
    const store = createStore();
    const pageId = store.getState().addPage("Temporal");

    store.getState().removePage(pageId);
    expect(store.getState().schema.pages).toHaveLength(1);
    expect(store.getState().activePageId).toBe("page_1");
    expect(store.getState().selectedFieldId).toBeNull();
  });

  it("no elimina la última página", () => {
    const store = createStore();
    store.getState().removePage("page_1");
    expect(store.getState().schema.pages).toHaveLength(1);
    expect(store.getState().past).toHaveLength(0);
  });

  it("añade un campo en otra página y en el índice indicado", () => {
    const store = createStore();
    const first = store.getState().addField("text")!;
    const secondPage = store.getState().addPage("Página 2");
    const inserted = store.getState().addField("email", {
      pageId: secondPage,
      index: 0,
    })!;

    expect(store.getState().activePageId).toBe(secondPage);
    expect(store.getState().selectedFieldId).toBe(inserted);
    expect(store.getState().schema.pages[1]?.fields[0]?.id).toBe(inserted);
    expect(store.getState().schema.pages[0]?.fields[0]?.id).toBe(first);
  });
});
