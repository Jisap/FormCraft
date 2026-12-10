/**
 * Configuración central del servidor de autenticación con Better Auth.
 *
 * @description
 * Este archivo define la instancia principal de Better Auth para el backend.
 * Se encarga de conectar el sistema de autenticación con la base de datos (vía Prisma),
 * habilitar los métodos de inicio de sesión y optimizar el rendimiento de las sesiones.
 *
 * @security
 * Este archivo vive EXCLUSIVAMENTE en el servidor. Nunca debe importarse en un
 * componente cliente ("use client"), ya que expone la configuración de la base de datos
 * y las claves secretas de la aplicación.
 *
 * @usage
 * Se importa en:
 * - Rutas de API (ej: app/api/auth/[...all]/route.ts)
 * - Server Actions
 * - Funciones de utilidad del servidor (ej: requireSession)
 */

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "@/lib/prisma";

/**
 * Normaliza las URLs configuradas y añade la variante loopback equivalente.
 *
 * @description
 * Better Auth valida la cabecera `Origin` de las peticiones de escritura (login,
 * registro, logout) contra esta lista. Si la app se abre en `127.0.0.1` pero
 * `BETTER_AUTH_URL` apunta a `localhost` (o viceversa), el login falla con
 * `403 Invalid origin`. Aquí se aceptan ambas variantes para el mismo puerto.
 */
function getTrustedOrigins(request?: Request): string[] {
  const origins = new Set<string>();
  const configuredUrls = [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ].filter((value): value is string => Boolean(value));

  for (const value of configuredUrls) {
    try {
      const url = new URL(value);
      origins.add(url.origin);

      if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
        const loopbackHost =
          url.hostname === "localhost" ? "127.0.0.1" : "localhost";
        origins.add(
          `${url.protocol}//${loopbackHost}${url.port ? `:${url.port}` : ""}`,
        );
      }
    } catch {
      // Ignorar URLs mal formadas en la configuración.
    }
  }

  // En desarrollo se acepta el origen real del navegador (LAN, otro puerto o
  // un túnel). En producción solo se confía en las URLs configuradas.
  if (process.env.NODE_ENV !== "production") {
    const origin = request?.headers.get("origin");

    if (origin) {
      origins.add(origin);
    }
  }

  return [...origins];
}

export const auth = betterAuth({
  // === BASE DE DATOS ===
  // El adaptador de Prisma conecta Better Auth con tu esquema de base de datos existente.
  // Better Auth se encarga automáticamente de crear/leer las tablas `user` y `session`
  // sin que tengas que escribir queries manuales de SQL/Prisma.
  database: prismaAdapter(prisma, {
    // Especificar el dialecto SQL ayuda al adaptador a manejar correctamente 
    // tipos de datos específicos (ej: formatos de fecha o JSONB en PostgreSQL).
    provider: "postgresql",
  }),

  // === MÉTODOS DE AUTENTICACIÓN ===
  // Habilita el flujo clásico de registro e inicio de sesión con correo y contraseña.
  // Better Auth se encarga de hashear la contraseña (usando bcrypt/Argon2 internamente)
  // y de validar las credenciales de forma segura.
  emailAndPassword: {
    enabled: true,
    // Opcional: aquí se podrían añadir requisitos de complejidad de contraseña 
    // o configuración de correos de verificación (si se habilita requireEmailVerification).
  },

  // === ORÍGENES DE CONFIANZA (CSRF) ===
  // Better Auth rechaza con 403 cualquier petición de escritura cuyo `Origin`
  // no esté en esta lista. Sin esto, abrir la app en 127.0.0.1 o en otro puerto
  // (por ejemplo, si el 3000 está ocupado) impide iniciar sesión.
  trustedOrigins: getTrustedOrigins,

  // === GESTIÓN DE SESIONES ===
  session: {
    // OPTIMIZACIÓN CRÍTICA DE RENDIMIENTO:
    // Habilita el caché de la sesión en la cookie del navegador.
    cookieCache: {
      enabled: true,
      // La sesión se valida contra la base de datos como máximo una vez cada 5 minutos (60 * 5 segundos).
      // Durante ese tiempo, las peticiones subsequentes leen la sesión directamente de la cookie firmada,
      // reduciendo drásticamente la carga en la base de datos (de N peticiones/segundo a 1 cada 5 min).
      maxAge: 60 * 5,
    },
  },
});
