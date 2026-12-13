# FormCraft — Plan maestro

**Versión:** 1.2 · **Estado:** Fase 5 completada; Fase 6 pendiente

Aplicación web para diseñar, personalizar, publicar y gestionar formularios
dinámicos mediante un constructor visual. Proyecto personal / portfolio,
monolito modular, interfaz en español preparada para internacionalización.

FormCraft no debe ser una copia visual ni funcional de Typeform, Tally o Jotform.

## Objetivos

- Crear formularios con drag & drop.
- Editor visual dividido en tres paneles (Split Editor).
- Configurar cada campo individualmente.
- Personalizar el aspecto de los formularios.
- Reglas y lógica condicional.
- Publicación mediante URLs públicas.
- Recogida y administración de respuestas.
- Estadísticas básicas y exportación.

## Principios

1. Código modular y mantenible.
2. TypeScript estricto.
3. Separación entre constructor, motor de renderizado y respuestas.
4. Componentes reutilizables.
5. Validación en cliente y servidor.
6. Evitar duplicación de lógica.
7. No introducir dependencias innecesarias.
8. Funcionalidad real, no interfaces simuladas.
9. Diseñar para futuras ampliaciones.
10. No implementar nada fuera de la fase actual sin autorización.

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| UI | React 19, TypeScript |
| Estilos | Tailwind CSS v4 |
| Componentes | shadcn/ui (base Radix), Lucide React |
| Drag & drop | dnd-kit |
| Estado del editor | Zustand |
| Formularios | React Hook Form + Zod |
| Backend | Server Components, Server Actions, Route Handlers |
| ORM | Prisma 7 + adaptador `@prisma/adapter-pg` |
| Base de datos | PostgreSQL |
| Auth | Better Auth |
| Gráficos | Recharts |
| Testing | Vitest, React Testing Library, Playwright |

Las versiones se verifican al inicializar; no fijar versiones antiguas.

## Arquitectura

Monolito modular. Módulos con responsabilidades independientes que comparten
aplicación y base de datos:

- **Dashboard:** listar, crear, duplicar, eliminar formularios y estadísticas.
- **Builder:** añadir, eliminar, reordenar y configurar campos; historial.
- **Renderer:** interpretar el esquema JSON y renderizar sin Zustand.
- **Form Engine:** validación, envíos, reglas, multipágina y estados.
- **Publishing:** versiones inmutables, URL pública, publicar/despublicar.
- **Responses:** persistencia, consulta, filtros y exportación CSV.
- **Analytics:** visitas, envíos, conversión y gráficos.
- **Settings:** preferencias y configuración.

## Editor (Split Editor)

Tres zonas:

1. **Izquierda:** catálogo de campos, categorías, elementos añadidos,
   reordenación, navegación entre páginas.
2. **Central:** previsualización en tiempo real, selección de campo,
   vista escritorio/móvil.
3. **Derecha:** propiedades del campo seleccionado según su tipo.

Comportamiento: seleccionar muestra propiedades; editar actualiza la
previsualización; arrastrar añade y reordena; eliminar pide confirmación;
deshacer/rehacer; guardado automático con control de concurrencia.

El estado de edición (Zustand) no debe confundirse con el estado persistido.

## Campos

Iniciales: texto corto, texto largo, email, número, teléfono, URL, desplegable,
radio, checkbox, fecha, hora, texto informativo, separador, encabezado y
campo oculto.

Posteriores (no en la primera versión): estrellas, escala, firma, archivos,
color, dirección y matriz de opciones.

Debe existir un **registro centralizado** de tipos de campo (identificador,
nombre, icono, categoría, componente de renderizado, propiedades admitidas,
valores por defecto, validación y componente de configuración). No usar
cadenas de condiciones dispersas.

## Modelo de datos

Entidades: `User`, `Form`, `FormVersion`, `FormResponse`, `FormVisit`, `Media`.

- Un usuario tiene varios formularios.
- Un formulario tiene varias versiones.
- Cada respuesta referencia la versión con la que se creó.
- Las visitas son eventos anónimos o seudónimos.
- Las respuestas se guardan como JSON estructurado.

Detalle en [DATABASE.md](./DATABASE.md).

## Form Schema

Contrato JSON entre Builder y Renderer, versionado y validado con Zod.
Identificadores estables e independientes de la posición. El Renderer no
confía en JSON sin validar. La publicación genera una instantánea inmutable.

Detalle en [FORM_SCHEMA.md](./FORM_SCHEMA.md).

## Lógica condicional

Operadores: `equals`, `not_equals`, `contains`, `not_contains`,
`greater_than`, `less_than`, `is_empty`, `is_not_empty`.
Acciones: `show`, `hide`. Motor independiente y determinista. Los campos
ocultos no deben generar respuestas inválidas ni conservar valores.

## Publicación y versiones

Estados: `DRAFT`, `PUBLISHED`, `ARCHIVED`.

Publicar: validar esquema → crear versión → instantánea inmutable → activar →
habilitar URL (`/f/slug`). Las modificaciones posteriores van al borrador y no
alteran versiones publicadas ni respuestas anteriores.

Implementado en `Form.publishedVersionId` (único) + `FormVersion`. Detalle en
[PUBLICATION.md](./PUBLICATION.md).

## Respuestas y analítica

Recibir, validar en servidor, guardar, consultar, filtrar, buscar, exportar CSV
y consultar la versión utilizada. Protección contra spam, rate limiting y
validación de seguridad.

Implementado en `src/features/responses`: listado paginado, detalle por versión,
filtros por formulario/versión/fechas y exportación CSV limitada al propietario.
Las etiquetas y columnas se derivan del esquema de la versión, no del borrador.
Detalle en [RESPONSES.md](./RESPONSES.md).

Conversión = respuestas válidas / visitas registradas × 100. Definir qué es una
visita y evitar contar recargas como usuarios únicos.

## Seguridad

Validación en servidor, control de acceso, comprobación de propiedad,
protección de endpoints públicos, rate limiting, validación de archivos y
tamaño, sanitización, secretos en variables de entorno. Los formularios
públicos no ejecutan código ni interpretan HTML/JS de usuarios.

## Roadmap

| Fase | Contenido | Estado |
| --- | --- | --- |
| 0 | Preparación, stack, estructura, Prisma, auth, testing | Completada |
| 1 | Dashboard y CRUD de formularios | Completada |
| 2 | Constructor (Split Editor) | Completada |
| 3 | Renderer | Completada |
| 4 | Publicación y versiones | Completada |
| 5 | Respuestas y exportación | Completada |
| 6 | Lógica condicional | Pendiente |
| 7 | Analítica y acabado | Pendiente |

Detalle en [ROADMAP.md](./ROADMAP.md).

## Estrategia de trabajo con agentes

1. Leer este documento antes de desarrollar.
2. Consultar ARCHITECTURE.md antes de modificar arquitectura.
3. Consultar DATABASE.md antes de modificar modelos.
4. Respetar contratos de tipos y esquemas.
5. No duplicar funcionalidades.
6. No instalar dependencias sin justificarlas.
7. No sustituir tecnologías sin autorización.
8. No tocar módulos ajenos sin necesidad.
9. Añadir pruebas para funcionalidades importantes.
10. Actualizar documentación cuando cambien contratos o arquitectura.

Cada tarea debe incluir objetivo, contexto, archivos afectados, dependencias,
criterios de aceptación y pruebas. No implementar una fase completa de una vez.

**Definition of Done:** código implementado, TypeScript sin errores,
validaciones funcionando, pruebas pasando, sin regresiones y documentación
actualizada.

## Fuera del alcance del MVP

Suscripciones, pagos, planes, organizaciones multiusuario, colaboración en
tiempo real, marketplace, integraciones complejas, IA y app móvil nativa.
