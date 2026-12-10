"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useStore } from "zustand";

import type { FormSchema } from "@/lib/validations/form-schema";
import { createBuilderStore, type BuilderStore } from "@/stores/builder-store";

type BuilderStoreApi = ReturnType<typeof createBuilderStore>;

const BuilderStoreContext = createContext<BuilderStoreApi | null>(null);

type BuilderStoreProviderProps = {
  formId: string;
  initialSchema: FormSchema;
  children: ReactNode;
};

/**
 * Crea un store de construcción por editor (no global) para que cada
 * formulario tenga su propio esquema e historial. Montar el proveedor con
 * `key={form.id}` garantiza que al cambiar de formulario se reinicie.
 */
export function BuilderStoreProvider({
  formId,
  initialSchema,
  children,
}: BuilderStoreProviderProps) {
  const [store] = useState(() => createBuilderStore(formId, initialSchema));

  return (
    <BuilderStoreContext.Provider value={store}>
      {children}
    </BuilderStoreContext.Provider>
  );
}

export function useBuilderStore<T>(selector: (state: BuilderStore) => T): T {
  const store = useContext(BuilderStoreContext);
  if (!store) {
    throw new Error("useBuilderStore debe usarse dentro de BuilderStoreProvider.");
  }
  return useStore(store, selector);
}
