import { createStore } from "zustand/vanilla";

import type { ConditionRule, FieldType, FormSchema } from "@/lib/validations/form-schema";
import {
  addFieldToSchema,
  addPageToSchema,
  addRuleToSchema,
  moveFieldInSchema,
  movePageInSchema,
  removeFieldFromSchema,
  removePageFromSchema,
  removeRuleFromSchema,
  renamePageInSchema,
  type RulePatch,
  updateFieldInSchema,
  updateRuleInSchema,
  type FieldPatch,
  type PageMoveDirection,
} from "@/features/builder/schema-ops";

/**
 * Store de edición del constructor.
 *
 * El esquema editable vive aquí y nunca se confunde con `Form.draftSchema`
 * persistido: la sincronización la hace la Server Action `saveDraftSchema`.
 * El historial (`past`/`future`) permite deshacer y rehacer sin tocar la UI.
 */

const HISTORY_LIMIT = 50;

/**
 * Ventana para agrupar ediciones consecutivas del mismo control en un solo
 * paso del historial (p. ej. escribir en el campo "Etiqueta" no genera un
 * "deshacer" por cada tecla).
 */
const COALESCE_WINDOW_MS = 600;

export type BuilderStoreState = {
  formId: string;
  schema: FormSchema;
  selectedFieldId: string | null;
  activePageId: string;
  /** Estados previos del esquema, del más antiguo al más reciente. */
  past: FormSchema[];
  /** Estados deshechos, el primero es el siguiente a rehacer. */
  future: FormSchema[];
  lastEditKey: string | null;
  lastEditAt: number;
};

export type BuilderStoreActions = {
  addField: (
    type: FieldType,
    options?: { pageId?: string; index?: number },
  ) => string | null;
  removeField: (fieldId: string) => void;
  updateField: (fieldId: string, patch: FieldPatch) => void;
  moveField: (activeId: string, overId: string) => void;
  addPage: (title?: string) => string;
  renamePage: (pageId: string, title: string) => void;
  removePage: (pageId: string) => void;
  movePage: (pageId: string, direction: PageMoveDirection) => void;
  addRule: (rule: Omit<ConditionRule, "id"> & { id?: string }) => string;
  removeRule: (ruleId: string) => void;
  updateRule: (ruleId: string, patch: RulePatch) => void;
  selectField: (fieldId: string | null) => void;
  selectPage: (pageId: string) => void;
  applyFormDetails: (
    title: string,
    description: string | null,
    settings?: Partial<FormSchema["settings"]>,
  ) => void;
  undo: () => void;
  redo: () => void;
};

export type BuilderStore = BuilderStoreState & BuilderStoreActions;

function pageHasField(schema: FormSchema, fieldId: string | null): boolean {
  if (!fieldId) return false;
  return schema.pages.some((page) =>
    page.fields.some((field) => field.id === fieldId),
  );
}

function resolveActivePageId(schema: FormSchema, activePageId: string): string {
  return schema.pages.some((page) => page.id === activePageId)
    ? activePageId
    : (schema.pages[0]?.id ?? "");
}

function sameSchema(a: FormSchema, b: FormSchema): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

export function createBuilderStore(formId: string, initialSchema: FormSchema) {
  return createStore<BuilderStore>()((set, get) => {
    /**
     * Aplica un esquema nuevo y registra el paso en el historial.
     *
     * @param next Esquema resultante de una operación.
     * @param editKey Identificador del control editado; si se repite dentro de
     *   `COALESCE_WINDOW_MS` la edición se fusiona con el paso anterior.
     */
    function commit(next: FormSchema, editKey: string | null) {
      const state = get();
      if (sameSchema(state.schema, next)) return;

      const now = Date.now();
      const canCoalesce =
        editKey !== null &&
        editKey === state.lastEditKey &&
        now - state.lastEditAt <= COALESCE_WINDOW_MS;

      if (canCoalesce) {
        // Mismo control editándose en ráfaga: se actualiza el estado actual sin
        // añadir un paso nuevo al historial.
        set({ schema: next, future: [], lastEditAt: now });
        return;
      }

      set({
        schema: next,
        past: [...state.past, state.schema].slice(-HISTORY_LIMIT),
        future: [],
        lastEditKey: editKey,
        lastEditAt: now,
      });
    }

    return {
      formId,
      schema: initialSchema,
      selectedFieldId: null,
      activePageId: initialSchema.pages[0]?.id ?? "",
      past: [],
      future: [],
      lastEditKey: null,
      lastEditAt: 0,

      addField(type, options) {
        const { schema, activePageId } = get();
        const targetPageId = options?.pageId ?? activePageId;
        const result = addFieldToSchema(
          schema,
          type,
          targetPageId,
          options?.index,
        );
        commit(result.schema, `add:${result.createdFieldId}`);
        set({
          activePageId: result.pageId || activePageId,
          selectedFieldId: result.createdFieldId,
        });
        return result.createdFieldId;
      },

      removeField(fieldId) {
        const state = get();
        commit(removeFieldFromSchema(state.schema, fieldId), `remove:${fieldId}`);
        if (state.selectedFieldId === fieldId) {
          set({ selectedFieldId: null });
        }
      },

      updateField(fieldId, patch) {
        const state = get();
        const patchKey = Object.keys(patch).sort().join(",");
        commit(
          updateFieldInSchema(state.schema, fieldId, patch),
          `update:${fieldId}:${patchKey}`,
        );
      },

      moveField(activeId, overId) {
        const state = get();
        commit(
          moveFieldInSchema(state.schema, activeId, overId, state.activePageId),
          `move:${activeId}:${overId}`,
        );
      },

      addPage(title) {
        const state = get();
        const result = addPageToSchema(state.schema, title);
        commit(result.schema, `page:add:${result.createdPageId}`);
        set({
          activePageId: result.createdPageId,
          selectedFieldId: null,
        });
        return result.createdPageId;
      },

      renamePage(pageId, title) {
        const state = get();
        commit(
          renamePageInSchema(state.schema, pageId, title),
          `page:rename:${pageId}`,
        );
      },

      removePage(pageId) {
        const state = get();
        const next = removePageFromSchema(state.schema, pageId);
        if (next === state.schema) return;

        commit(next, `page:remove:${pageId}`);

        if (!next.pages.some((page) => page.id === state.activePageId)) {
          set({
            activePageId: next.pages[0]?.id ?? "",
            selectedFieldId: null,
          });
        }
      },

      movePage(pageId, direction) {
        const state = get();
        commit(
          movePageInSchema(state.schema, pageId, direction),
          `page:move:${pageId}:${direction}`,
        );
      },

      addRule(rule) {
        const state = get();
        const { schema, createdRuleId } = addRuleToSchema(state.schema, rule);
        commit(schema, `rule:add:${createdRuleId}`);
        return createdRuleId;
      },

      removeRule(ruleId) {
        const state = get();
        commit(removeRuleFromSchema(state.schema, ruleId), `rule:remove:${ruleId}`);
      },

      updateRule(ruleId, patch) {
        const state = get();
        commit(updateRuleInSchema(state.schema, ruleId, patch), `rule:update:${ruleId}`);
      },

      selectField(fieldId) {
        set({ selectedFieldId: fieldId });
      },

      selectPage(pageId) {
        const state = get();
        if (!state.schema.pages.some((page) => page.id === pageId)) return;
        set({ activePageId: pageId, selectedFieldId: null });
      },

      /**
       * Sincroniza los metadatos del formulario con el esquema en memoria tras
       * guardarlos desde el diálogo del editor. No añade un paso al historial:
       * el título/descripción del formulario no se deshacen con Ctrl+Z.
       */
      applyFormDetails(title, description, settings) {
        const state = get();
        const next = { ...state.schema, title };
        const trimmed = description?.trim();

        if (trimmed) {
          next.description = trimmed;
        } else {
          delete next.description;
        }

        if (settings) {
          next.settings = { ...state.schema.settings, ...settings };
        }

        set({ schema: next, lastEditKey: null, lastEditAt: 0 });
      },

      undo() {
        const state = get();
        const previous = state.past.at(-1);
        if (!previous) return;

        set({
          schema: previous,
          past: state.past.slice(0, -1),
          future: [state.schema, ...state.future].slice(0, HISTORY_LIMIT),
          lastEditKey: null,
          lastEditAt: 0,
          activePageId: resolveActivePageId(previous, state.activePageId),
          selectedFieldId: pageHasField(previous, state.selectedFieldId)
            ? state.selectedFieldId
            : null,
        });
      },

      redo() {
        const state = get();
        const next = state.future[0];
        if (!next) return;

        set({
          schema: next,
          past: [...state.past, state.schema].slice(-HISTORY_LIMIT),
          future: state.future.slice(1),
          lastEditKey: null,
          lastEditAt: 0,
          activePageId: resolveActivePageId(next, state.activePageId),
          selectedFieldId: pageHasField(next, state.selectedFieldId)
            ? state.selectedFieldId
            : null,
        });
      },
    };
  });
}
