# Roadmap

## Fase 0 — Preparación ✅

- [x] Inicializar Next.js 16 con TypeScript.
- [x] Configurar Tailwind CSS v4.
- [x] Inicializar shadcn/ui (base Radix).
- [x] Instalar dnd-kit, Zustand, React Hook Form, Zod, Recharts, Lucide.
- [x] Configurar Prisma 7 + PostgreSQL.
- [x] Configurar Better Auth (servidor y cliente).
- [x] Crear estructura modular.
- [x] Configurar Vitest + Testing Library + Playwright.
- [x] Documentación base y contrato `FormSchema`.
- [x] Conectar una base de datos real y ejecutar la primera migración.
- [x] Probar registro/login de extremo a extremo (requiere base de datos).

## Fase 1 — Dashboard ✅

- [x] Layout principal y navegación.
- [x] Listado de formularios.
- [x] Crear, renombrar, duplicar y eliminar.
- [x] Criterio: CRUD funcional de formularios.

## Fase 2 — Constructor ✅

- [x] Split Editor (shell de 3 paneles: campos / lienzo / propiedades).
- [x] Registro centralizado de campos.
- [x] Drag & drop y reordenación (dnd-kit, dentro del lienzo).
- [x] Panel de propiedades contextual (edición básica por tipo de campo).
- [x] Guardado automático (debounce + guardado manual de borrador).
- [x] Deshacer/rehacer (historial con agrupación de ediciones rápidas).
- [x] Estado de edición en Zustand (store dedicado por editor).
- [x] Soporte multipágina en UI.
- [x] Arrastrar campos del catálogo al lienzo (inserción en la posición soltada).
- [x] Control de concurrencia al guardar.
- [x] Criterio: formulario creado desde cero y conservado al recargar.

## Fase 3 — Renderer ✅

- [x] Renderizado dinámico de los 15 tipos de `FIELD_TYPES`.
- [x] Validaciones y mensajes de error.
- [x] Previsualización interactiva y paginada desde el editor.
- [x] Accesibilidad base: labels, grupos, `aria-describedby`, `aria-invalid`,
      estados de éxito y niveles de encabezado.
- [x] Criterio: el mismo esquema funciona en editor, preview y formulario
      público.

## Fase 4 — Publicación ✅

- [x] Versionado e instantáneas inmutables (`FormVersion`).
- [x] `Form.publishedVersionId` + estado `PUBLISHED`.
- [x] Publicar/despublicar con validación de campos respondibles.
- [x] URL pública `/f/[slug]` con 404 propio.
- [x] Criterio: un usuario externo completa un formulario publicado.

## Fase 5 — Respuestas ✅

- [x] Recepción y persistencia validadas en servidor.
- [x] Respuestas vinculadas a su versión publicada.
- [x] Listado, detalle y filtros en el dashboard.
- [x] Exportación CSV derivada de la versión.
- [x] Criterio: el propietario consulta y exporta las respuestas recibidas.

## Fase 6 — Lógica condicional

- [ ] Constructor de reglas y operadores.
- [ ] Mostrar/ocultar campos.
- [ ] Validación de dependencias.
- [ ] Criterio: reglas funcionan en previsualización y publicación.

## Fase 7 — Analítica y acabado ✅

- [x] Visitas y conversión.
- [x] Gráficos con Recharts.
- [x] Accesibilidad, optimización y E2E.
- [x] Búsqueda por contenido de respuestas.
- [x] Criterio: aplicación probada y lista para desplegar.
