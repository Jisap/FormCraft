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

## Fase 2 — Constructor (en curso)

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

## Fase 3 — Renderer

- [ ] Renderizado dinámico de campos básicos.
- [ ] Validaciones y mensajes de error.
- [ ] Previsualización y responsive.
- [ ] Criterio: el mismo esquema funciona en editor y formulario público.

## Fase 4 — Publicación

- [ ] Versionado e instantáneas inmutables.
- [ ] URL pública `/f/[slug]`.
- [ ] Publicar/despublicar.
- [ ] Criterio: un usuario externo completa un formulario publicado.

## Fase 5 — Respuestas

- [ ] Recepción y persistencia.
- [ ] Listado, detalle y filtros.
- [ ] Exportación CSV.
- [ ] Criterio: respuestas vinculadas a su versión.

## Fase 6 — Lógica condicional

- [ ] Constructor de reglas y operadores.
- [ ] Mostrar/ocultar campos.
- [ ] Validación de dependencias.
- [ ] Criterio: reglas funcionan en previsualización y publicación.

## Fase 7 — Analítica y acabado

- [ ] Visitas y conversión.
- [ ] Gráficos con Recharts.
- [ ] Accesibilidad, optimización y E2E.
- [ ] Criterio: aplicación probada y lista para desplegar.
