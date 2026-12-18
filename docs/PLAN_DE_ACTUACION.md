# Plan de Actuación — FormCraft

Este documento recoge el plan de mejora técnica y de producto para **FormCraft**, organizado para ejecutarse en sesiones diarias de **8 pasos**, realizando **un `commit` y un `push` por cada paso**.

## Reglas de trabajo por sesión
- **8 pasos por sesión** (1 paso = 1 tarea atómica y verificable).
- Al completar cada paso: verificar (`typecheck`, `lint`, `test` según aplique), hacer `git commit` descriptivo y `git push`.
- Marcar cada paso completado (`[x]`) antes de pasar al siguiente.

---

## Sesión 1: Saneamiento técnico y base estable
1. [x] Corregir el warning `Cannot update a component (FormRenderer) while rendering a different component (Watch)` en `FormRenderer`.
2. [x] Eliminar el warning de lint `ConditionAction` sin usar en `src/lib/validations/condition-engine.ts`.
3. [x] Eliminar el índice redundante `@@index([slug])` en `prisma/schema.prisma` (ya cubierto por `@unique`).
4. [x] Revisar y resolver el posible conflicto `onDelete: Cascade` (`Form`) vs `onDelete: Restrict` (`FormVersion`) en `FormResponse` dentro de `prisma/schema.prisma`.
5. [x] Añadir limpieza de entradas expiradas en `src/lib/rate-limit.ts` para evitar fugas de memoria.
6. [x] Optimizar `vitest.config.mts` (evaluar `pool: 'vmThreads'`) para reducir el tiempo de creación de `jsdom`.
7. [x] Verificar suite completa (`npm run typecheck`, `npm run lint`, `npm test`) y documentar estado base.
8. [x] Revisar y completar la página de Ajustes (`src/app/(dashboard)/settings/page.tsx`) con edición básica de perfil.

---

## Sesión 2: Visibilidad, distribución y plantillas (Fase 1)
1. [x] Diseñar componente/modal "Compartir y Embeber" accesible al publicar un formulario y desde la tarjeta del dashboard.
2. [x] Añadir copia rápida del enlace público (`/f/[slug]`) con feedback visual.
3. [x] Añadir generador de código `<iframe>` listo para copiar (con opciones básicas de alto/ancho).
4. [x] Añadir generación y descarga de código QR (SVG/PNG) del enlace público.
5. [x] Definir 3–4 plantillas iniciales de formulario (Contacto, Encuesta de satisfacción, Registro a evento).
6. [x] Integrar selector de plantillas en el flujo de creación de formulario (`create-form-dialog.tsx`).
7. [x] Añadir tests unitarios para el modal de compartir y selector de plantillas.
8. [x] Verificar flujo completo de creación desde plantilla, publicación y copia de embed/QR.

---

## Sesión 3: Exportación de datos y formularios (Fase 2)
1. [x] Mejorar visibilidad del botón de exportación en la vista de respuestas y detalle.
2. [x] Añadir exportación de respuestas en formato **JSON** en `/api/forms/[formId]/responses/export`.
3. [x] Añadir exportación de respuestas en formato **Excel (`.xlsx`)**.
4. [x] Añadir botón para **exportar el esquema del formulario en JSON** desde el editor/dashboard.
5. [x] Añadir opción para **importar un formulario desde JSON** al crear uno nuevo.
6. [x] Diseñar generador de código **HTML estático** básico a partir del esquema del formulario.
7. [x] Diseñar generador de código **React (`react-hook-form` + `zod`)** a partir del esquema del formulario.
8. [x] Añadir tests para las nuevas exportaciones (JSON, XLSX, esquema y código).

---

## Sesión 4: Automatización y cierre del ciclo (Fase 3)
1. [ ] Añadir campos de configuración post-envío en el formulario (mensaje de agradecimiento personalizado y URL de redirección).
2. [ ] Implementar la lógica de mensaje personalizado / redirección en `public-form.tsx`.
3. [ ] Añadir modelo/configuración de **Webhooks** por formulario en `prisma/schema.prisma`.
4. [ ] Crear UI en el editor/ajustes del formulario para configurar URL de webhook y activarlo/desactivarlo.
5. [ ] Implementar envío `POST` asíncrono al webhook cuando se registra una nueva respuesta.
6. [ ] Añadir registro/estado básico del último envío de webhook (éxito/error) para depuración del usuario.
7. [ ] Configurar notificación por email al propietario ante nueva respuesta (o preparar proveedor/cola).
8. [ ] Verificar flujo completo con tests unitarios y prueba manual/E2E.
