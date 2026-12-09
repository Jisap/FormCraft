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
 * Requiere la variable de entorno `NEXT_PUBLIC_APP_URL` definida en `.env.local`.
 * El prefijo `NEXT_PUBLIC_` es OBLIGATORIO para que Next.js inyecte esta variable
 * en el código del lado del cliente durante el build.
 */

// Better Auth generó automáticamente un objeto con métodos tipados. 
// authClient.signIn.email() no es magia: es un wrapper de fetch que
// Better Auth construye por ti.
export const authClient = createAuthClient({
  // baseURL es crucial: le dice al cliente cuál es la URL absoluta de la aplicación.
  // Better Auth la utiliza para construir las rutas de las API (ej: /api/auth/sign-in)
  // y para manejar correctamente las cookies y redirecciones en producción.
  baseURL: process.env.NEXT_PUBLIC_APP_URL,

  // NOTA: Si en el servidor usas plugins de Better Auth (ej: twoFactor, organization),
  // debes pasarlos también aquí dentro de `plugins: [...]` para que el cliente
  // infiera correctamente los tipos de las funciones y respuestas.
});
