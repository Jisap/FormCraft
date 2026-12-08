"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

/**
 * Formulario de inicio de sesión con gestión de estado de carga y errores.
 *
 * @description
 * Componente cliente de Next.js que maneja la autenticación por correo/contraseña.
 * Utiliza la API nativa `FormData` para evitar el "boilerplate" de estados controlados
 * en cada input, mejorando la legibilidad y el rendimiento.
 *
 * @a11y
 * - Atributos `autoComplete` explícitos para que los gestores de contraseñas funcionen correctamente.
 * - `role="alert"` en el mensaje de error para que los lectores de pantalla lo anuncien inmediatamente.
 * - Labels vinculados a sus inputs mediante `htmlFor` e `id`.
 */
export function LoginForm() {
  const router = useRouter();

  // Estado para mostrar mensajes de error de autenticación
  const [error, setError] = useState<string | null>(null);

  // Estado de carga para deshabilitar el formulario y evitar doble envío (double submit)
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // Evita la recarga nativa de la página

    // Limpiar errores previos y activar estado de carga al inicio del proceso
    setError(null);
    setPending(true);

    // Extracción de datos usando FormData nativo.
    // Es más limpio y robusto que mantener un estado controlado para cada campo.
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    // Llamada al cliente de autenticación (ej: Better Auth, NextAuth, o custom)
    const { error: authError } = await authClient.signIn.email({
      email,
      password,
    });

    if (authError) {
      // Si falla, mostramos el mensaje y desactivamos el estado de carga
      setError(authError.message ?? "No se pudo iniciar sesión.");
      setPending(false);
      return; // Salimos temprano, no navegamos
    }

    // ÉXITO: 
    // 1. router.push: navega al dashboard.
    // 2. router.refresh: fuerza a Next.js a revalidar los Server Components 
    //    (como el layout o el dashboard) para que reconozcan la nueva sesión 
    //    y actualicen la UI (ej: mostrar "Cerrar sesión" en lugar de "Entrar").
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Campo de Email */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email" // Necesario para que FormData lo capture
          type="email"
          autoComplete="email" // Ayuda a los gestores de contraseñas
          placeholder="tu@correo.com"
          required
          disabled={pending} // Deshabilitado durante la petición para evitar envíos duplicados
        />
      </div>

      {/* Campo de Contraseña */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password" // Indica que es la contraseña para iniciar sesión (no una nueva)
          placeholder="••••••••"
          required
          disabled={pending}
        />
      </div>

      {/* Mensaje de error accesible */}
      {/* role="alert" hace que los screen readers lo lean en cuanto aparece en el DOM */}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {/* Botón de envío con estado de carga reactivo */}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>

      {/* Enlace de registro con estilos de hover accesibles */}
      <p className="text-center text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Crear una cuenta
        </Link>
      </p>
    </form>
  );
}