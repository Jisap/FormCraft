# Roadmap

## Fase 0 ? Preparaci?n ?

- [x] Inicializar Next.js 16 con TypeScript.
- [x] Configurar Tailwind CSS v4.
- [x] Inicializar shadcn/ui (base Radix).
- [x] Instalar dnd-kit, Zustand, React Hook Form, Zod, Recharts, Lucide.
- [x] Configurar Prisma 7 + PostgreSQL.
- [x] Configurar Better Auth (servidor y cliente).
- [x] Crear estructura modular.
- [x] Configurar Vitest + Testing Library + Playwright.
- [x] Documentaci?n base y contrato `FormSchema`.
- [x] Conectar una base de datos real y ejecutar la primera migraci?n.
- [x] Probar registro/login de extremo a extremo (requiere base de datos).

## Fase 1 ? Dashboard ?

- [x] Layout principal y navegaci?n.
- [x] Listado de formularios.
- [x] Crear, renombrar, duplicar y eliminar.
- [x] Criterio: CRUD funcional de formularios.

## Fase 2 ? Constructor (en curso)

- [x] Split Editor (shell de 3 paneles: campos / lienzo / propiedades).
- [x] Registro centralizado de campos.
- [x] Drag & drop y reordenaci?n (dnd-kit, dentro del lienzo).
- [x] Panel de propiedades contextual (edici?n b?sica por tipo de campo).
- [x] Guardado autom?tico (debounce + guardado manual de borrador).
- [ ] Deshacer/rehacer.
- [ ] Estado de edici?n en Zustand (store dedicado).
- [ ] Soporte multip?gina en UI.
- [ ] Control de concurrencia al guardar.
- [ ] Criterio: formulario creado desde cero y conservado al recargar.

## Fase 3 ? Renderer

- [ ] Renderizado din?mico de campos b?sicos.
- [ ] Validaciones y mensajes de error.
- [ ] Previsualizaci?n y responsive.
- [ ] Criterio: el mismo esquema funciona en editor y formulario p?blico.

## Fase 4 ? Publicaci?n

- [ ] Versionado e instant?neas inmutables.
- [ ] URL p?blica `/f/[slug]`.
- [ ] Publicar/despublicar.
- [ ] Criterio: un usuario externo completa un formulario publicado.

## Fase 5 ? Respuestas

- [ ] Recepci?n y persistencia.
- [ ] Listado, detalle y filtros.
- [ ] Exportaci?n CSV.
- [ ] Criterio: respuestas vinculadas a su versi?n.

## Fase 6 ? L?gica condicional

- [ ] Constructor de reglas y operadores.
- [ ] Mostrar/ocultar campos.
- [ ] Validaci?n de dependencias.
- [ ] Criterio: reglas funcionan en previsualizaci?n y publicaci?n.

## Fase 7 ? Anal?tica y acabado

- [ ] Visitas y conversi?n.
- [ ] Gr?ficos con Recharts.
- [ ] Accesibilidad, optimizaci?n y E2E.
- [ ] Criterio: aplicaci?n probada y lista para desplegar.
