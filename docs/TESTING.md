# Testing

## Unitarias e integración — Vitest

- Configuración: `vitest.config.mts`.
- Entorno: `jsdom`.
- Setup: `tests/setup.ts` (jest-dom).
- Alias `@` → `src`.
- Ubicación: `tests/unit` y `tests/integration`.
- Los E2E (`tests/e2e`) se excluyen de Vitest.

```bash
npm test          # ejecución única
npm run test:watch
npm run typecheck
```

## E2E — Playwright

El paquete `@playwright/test` está instalado. Antes de ejecutar por primera vez:

```bash
npx playwright install chromium
npm run test:e2e
```

`playwright.config.ts` ya está configurado (ver `tests/e2e/dashboard.spec.ts`).

## Criterios

- Añadir pruebas a funcionalidades importantes.
- Las validaciones de esquema son obligatorias.
- Un cambio no se considera terminado si rompe pruebas existentes.
