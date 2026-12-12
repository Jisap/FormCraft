# Builder

Editor de formularios (Split Editor) de la Fase 2.

## Estado actual

- Shell de 3 paneles: catálogo de campos, lienzo y propiedades.
- Registro centralizado de tipos de campo en
  `src/features/builder/registry.ts` (metadatos, categorías, valores por
  defecto y capacidades por tipo).
- Operaciones puras sobre `FormSchema` en
  `src/features/builder/schema-ops.ts` (añadir, eliminar, actualizar,
  reordenar, crear opción).
- Añadir campos desde el catálogo, eliminarlos y reordenarlos con dnd-kit.
  Cada fila del lienzo tiene un botón de papelera (con aviso para deshacer)
  además del botón "Eliminar campo" del panel de propiedades.
- Soporte multipágina: pestañas para cambiar de página activa, añadir,
  renombrar, mover a izquierda/derecha y eliminar (mínimo una página). La
  página activa determina qué campos se muestran y dónde se añaden.
- Panel de propiedades contextual (etiqueta, descripción, obligatorio,
  placeholder, opciones, contenido/valor según tipo).
- Guardado del borrador con la Server Action `saveDraftSchema` (validación
  Zod, filtro por `ownerId`, revalidación de rutas) + autosave con debounce y
  botón manual.
- Concurrencia optimista: el cliente envía el `Form.updatedAt` cargado y el
  servidor solo actualiza si coincide. Ante un conflicto se muestra el aviso y
  un botón "Recargar"; el autosave no reintenta en bucle.
- Publicación desde la cabecera:
  - "Publicar" valida que haya al menos un campo respondible, guarda el
    borrador actual y crea una `FormVersion` inmutable en una transacción.
  - `Form.publishedVersionId` apunta a la versión visible en `/f/[slug]` y el
    estado pasa a `PUBLISHED`.
  - "Despublicar" pasa a `DRAFT` y limpia `publishedVersionId`; las versiones y
    respuestas se conservan.
  - Mientras está publicado se muestra el enlace "Ver público" con el número de
    versión.
  - Ambas acciones usan la misma versión optimista y revalidan las rutas del
    editor y la pública.
- Estado de edición en Zustand:
  - `src/stores/builder-store.ts`: store de fábrica (vanilla), historial e
    integración con `schema-ops`.
  - `src/stores/builder-store-provider.tsx`: proveedor/hook para crear un store
    por editor (no global) y reiniciarlo al cambiar de formulario.
- Deshacer/rehacer:
  - Historial de hasta 50 estados.
  - Las ediciones rápidas del mismo control se agrupan (600 ms) para que
    escribir una etiqueta no genere un paso por tecla.
  - Botones en la cabecera y atajos `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` y
    `Ctrl/Cmd+Y`. Los atajos se ignoran dentro de inputs/textareas para no
    pisar el historial nativo del navegador.

## Arquitectura

| Pieza | Archivo |
| --- | --- |
| Store de edición | `src/stores/builder-store.ts` |
| Proveedor por editor | `src/stores/builder-store-provider.tsx` |
| Shell y autosave | `src/features/builder/components/builder-shell.tsx` |
| Propiedades | `src/features/builder/components/field-properties-panel.tsx` |
| Fila sortable | `src/features/builder/components/sortable-field-row.tsx` |
| Previsualización de campo | `src/features/builder/components/field-preview.tsx` |
| Páginas | `src/features/builder/components/pages-bar.tsx` |
| Registro de campos | `src/features/builder/registry.ts` |
| Operaciones de esquema | `src/features/builder/schema-ops.ts` |
| Guardado | `src/features/builder/actions.ts` |
| Publicación | `src/features/builder/publication-actions.ts` |
| Reglas de publicación | `src/features/builder/publication.ts` |
| Controles de publicación | `src/features/builder/components/publication-controls.tsx` |
| Carga | `src/features/builder/queries.ts` |
| Contrato | `src/lib/validations/form-schema.ts` |

## Reglas

- El estado de edición vive en cliente (Zustand) y no debe confundirse con el
  esquema persistido (`Form.draftSchema`).
- Toda mutación del esquema pasa por `schema-ops` y por el store para mantener
  el historial coherente.
- Registro centralizado de tipos de campo; no dispersar condicionales por tipo.
- Guardado con Server Actions, validación Zod en servidor y control de
  concurrencia optimista basado en `Form.updatedAt`.
