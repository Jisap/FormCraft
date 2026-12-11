# Roadmap

## Fase 0 â€” PreparaciÃ³n âœ…

- [x] Inicializar Next.js 16 con TypeScript.
- [x] Configurar Tailwind CSS v4.
- [x] Inicializar shadcn/ui (base Radix).
- [x] Instalar dnd-kit, Zustand, React Hook Form, Zod, Recharts, Lucide.
- [x] Configurar Prisma 7 + PostgreSQL.
- [x] Configurar Better Auth (servidor y cliente).
- [x] Crear estructura modular.
- [x] Configurar Vitest + Testing Library + Playwright.
- [x] DocumentaciÃ³n base y contrato `FormSchema`.
- [x] Conectar una base de datos real y ejecutar la primera migraciÃ³n.
- [x] Probar registro/login de extremo a extremo (requiere base de datos).

## Fase 1 â€” Dashboard âœ…

- [x] Layout principal y navegaciÃ³n.
- [x] Listado de formularios.
- [x] Crear, renombrar, duplicar y eliminar.
- [x] Criterio: CRUD funcional de formularios.

## Fase 2 â€” Constructor (en curso)

- [x] Split Editor (shell de 3 paneles: campos / lienzo / propiedades).
- [x] Registro centralizado de campos.
- [x] Drag & drop y reordenaciÃ³n (dnd-kit, dentro del lienzo).
- [x] Panel de propiedades contextual (ediciÃ³n bÃ¡sica por tipo de campo).
- [x] Guardado automÃ¡tico (debounce + guardado manual de borrador).
- [x] Deshacer/rehacer (historial con agrupaciÃ³n de ediciones rÃ¡pidas).
- [x] Estado de ediciÃ³n en Zustand (store dedicado por editor).
- [x] Soporte multipÃ¡gina en UI.
- [x] Arrastrar campos del catÃ¡logo al lienzo (inserciÃ³n en la posiciÃ³n soltada).
- [x] Control de concurrencia al guardar.
- [x] Criterio: formulario creado desde cero y conservado al recargar.

## Fase 3 - Renderer (en curso)

- [x] Renderizado dinamico de campos basicos.
- [x] Validaciones y mensajes de error.
- [x] Previsualizacion (dialogo desde el editor) y soporte responsive base.
- [ ] Ruta publica `/f/[slug]` y publicacion (Fase 4).
- [ ] Criterio: el mismo esquema funciona en editor y formulario publico.
## Fase 4 â€” PublicaciÃ³n

- [ ] Versionado e instantÃ¡neas inmutables.
- [ ] URL pÃºblica `/f/[slug]`.
- [ ] Publicar/despublicar.
- [ ] Criterio: un usuario externo completa un formulario publicado.

## Fase 5 â€” Respuestas

- [ ] RecepciÃ³n y persistencia.
- [ ] Listado, detalle y filtros.
- [ ] ExportaciÃ³n CSV.
- [ ] Criterio: respuestas vinculadas a su versiÃ³n.

## Fase 6 â€” LÃ³gica condicional

- [ ] Constructor de reglas y operadores.
- [ ] Mostrar/ocultar campos.
- [ ] ValidaciÃ³n de dependencias.
- [ ] Criterio: reglas funcionan en previsualizaciÃ³n y publicaciÃ³n.

## Fase 7 â€” AnalÃ­tica y acabado

- [ ] Visitas y conversiÃ³n.
- [ ] GrÃ¡ficos con Recharts.
- [ ] Accesibilidad, optimizaciÃ³n y E2E.
- [ ] Criterio: aplicaciÃ³n probada y lista para desplegar.

