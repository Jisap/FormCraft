"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

/**
 * Formulario de registro de usuario con validación en cliente y gestión de estados.
 *
 * @description
 * Componente cliente de Next.js que maneja la creación de cuentas.
 * Implementa validaciones tempranas en el cliente (longitud de nombre y contraseña)
 * para proporcionar feedback inmediato y evitar peticiones de red innecesarias.
 * Utiliza la API nativa `FormData` para una extracción de datos limpia y robusta,
 * evitando el "boilerplate" de estados controlados para cada campo.
 *
 * @a11y
 * - Atributos `autoComplete` específicos ("name", "email", "new-password") para
 *   una integración perfecta con gestores de contraseñas del navegador.
 * - `role="alert"` en el mensaje de error para anuncios inmediatos en lectores de pantalla.
 * - Labels vinculados a sus inputs mediante `htmlFor` e `id`.
 */
export function RegisterForm() {
  const router = useRouter();

  // Estado para mostrar mensajes de error (validación o del servidor)
  const [error, setError] = useState<string | null>(null);

  // Estado de carga para deshabilitar el formulario y evitar envíos duplicados
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // Evita la recarga nativa de la página

    // Limpiar errores previos y activar estado de carga
    setError(null);
    setPending(true);

    // Extracción de datos usando FormData nativo
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    // === VALIDACIÓN EN CLIENTE ===
    // Validamos antes de llamar al servidor para dar feedback instantáneo
    // y ahorrar una petición de red que sabemos que va a fallar.
    if (name.length < 2) {
      setError("Escribe tu nombre (mínimo 2 caracteres).");
      setPending(false);
      return; // Early return: detenemos la ejecución aquí
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      setPending(false);
      return; // Early return
    }

    // === PETICIÓN AL SERVIDOR ===
    // Llamada al cliente de Better Auth para registrar al usuario
    const { error: authError } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    if (authError) {
      // Si el servidor rechaza la petición (ej: email ya registrado)
      setError(authError.message ?? "No se pudo crear la cuenta.");
      setPending(false);
      return;
    }

    // ÉXITO: 
    // 1. router.push: navega al dashboard.
    // 2. router.refresh: fuerza a Next.js a revalidar los Server Components 
    //    para que reconozcan la nueva sesión y actualicen la UI globalmente.
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Campo de Nombre */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name" // Necesario para que FormData lo capture
          autoComplete="name" // Ayuda al navegador a autocompletar el nombre real del usuario
          placeholder="Tu nombre"
          required
          disabled={pending}
        />
      </div>

      {/* Campo de Email */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          required
          disabled={pending}
        />
      </div>

      {/* Campo de Contraseña */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          // "new-password" es CRUCIAL en registro: le dice al gestor de contraseñas 
          // que debe generar y guardar una contraseña NUEVA, no usar una existente.
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          minLength={8} // Validación HTML nativa como primera línea de defensa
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
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </Button>

      {/* Enlace de inicio de sesión con estilos de hover accesibles */}
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Iniciar sesión
        </Link>
      </p>
    </form>
  );
}