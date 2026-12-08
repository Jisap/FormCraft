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
