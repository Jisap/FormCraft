"use client";

import { createAuthClient } from "better-auth/react";

/**
 * Configuración centralizada del cliente de Better Auth.
 *
 * @description
 * Este archivo exporta una única instancia (singleton) del cliente de autenticación
 * que será consumida por los componentes de la interfaz (como `LoginForm`).
 *
 * Better Auth separa la configuración del servidor (donde se definen plugins,
 * bases de datos y secretos) de la del cliente. Este cliente se encarga de:
 * 1. Realizar las peticiones `fetch` a los endpoints del servidor de Better Auth.
 * 2. Gestionar las cookies de sesión en el navegador de forma transparente.
 * 3. Inferir tipos de TypeScript automáticamente basándose en la configuración del servidor.
 *
 * @environment
 * No requiere una URL absoluta: al no pasar `baseURL`, Better Auth usa el
 * origen actual del navegador (`/api/auth`). Así el login funciona igual en
 * `localhost`, `127.0.0.1`, una IP de la LAN o el puerto que asigne Next.js.
 */

// Better Auth generó automáticamente un objeto con métodos tipados. 
// authClient.signIn.email() no es magia: es un wrapper de fetch que
// Better Auth construye por ti.
export const authClient = createAuthClient({
  // Sin `baseURL`, las peticiones se hacen al mismo origen que sirve la app.
  // Usar `NEXT_PUBLIC_APP_URL` aquí rompía el login cuando el navegador abría
  // la app desde otro host/puerto (el POST iba a localhost:3000 y el servidor
  // lo rechazaba con `403 Invalid origin`).

  // NOTA: Si en el servidor usas plugins de Better Auth (ej: twoFactor, organization),
  // debes pasarlos también aquí dentro de `plugins: [...]` para que el cliente
  // infiera correctamente los tipos de las funciones y respuestas.
});
