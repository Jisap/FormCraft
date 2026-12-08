# Builder

> Pendiente — Fase 2.

Responsabilidades: añadir, eliminar, reordenar y configurar campos; selección;
propiedades contextuales; deshacer/rehacer; guardado automático.

Estado: Zustand en `src/stores` (aún sin implementar). El estado de edición no
se persiste directamente: se sincroniza con `Form.draftSchema`.

Reglas: registro centralizado de tipos de campo, actualización inmediata de la
previsualización y guardado con control de concurrencia.
