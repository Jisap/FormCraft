// NOTA: Ausencia intencional de "use client". 
// Este es un Server Component de Next.js por defecto, lo cual es óptimo para rendimiento y seguridad.

import { Suspense } from "react";

import { DashboardShell, DashboardShellSkeleton } from "@/features/dashboard/components/dashboard-shell";
import { requireSession } from "@/lib/auth-server";

/**
 * Layout protegido para el Dashboard (Auth Guard).
 *
 * @description
 * Este componente actúa como envoltorio de seguridad para toda la ruta `/dashboard` 
 * y sus subrutas. Garantiza que solo los usuarios autenticados puedan acceder al 
 * contenido, y gestiona la experiencia de carga durante la verificación de la sesión.
 *
 * @architecture
 * 1. Separación de responsabilidades: El `DashboardLayout` solo gestiona el límite 
 *    de streaming (`Suspense`), mientras que `AuthenticatedShell` maneja la lógica 
 *    asíncrona de autenticación.
 * 2. Streaming de React: Al usar `Suspense`, Next.js puede enviar el HTML del 
 *    skeleton inmediatamente al cliente mientras el servidor verifica la sesión 
 *    en segundo plano, mejorando el Time to First Byte (TTFB) percibido.
 *
 * @performance
 * Al ser un Server Component, la validación de la cookie/sesión ocurre 100% en el 
 * servidor. Cero kilobytes de JavaScript se envían al navegador para esta capa de protección.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // El fallback se muestra inmediatamente en el cliente mientras se resuelve 
    // la promesa del componente hijo asíncrono (AuthenticatedShell).
    <Suspense fallback={<DashboardShellSkeleton />}>
      <AuthenticatedShell>
        {children}
      </AuthenticatedShell>
    </Suspense>
  );
}

/**
 * Componente asíncrono que valida la sesión y renderiza el shell del dashboard.
 *
 * @description
 * Al ser una función `async`, podemos hacer `await` directamente de las utilidades 
 * del servidor (como la sesión o la base de datos) sin necesidad de `useEffect`, 
 * `useState` o librerías de fetching en el cliente (como SWR o React Query).
 *
 * @security
 * `requireSession()` actúa como un guardia de ruta. Si no hay una sesión válida 
 * (cookie expirada, revocada o inexistente), esta función debería lanzar un error 
 * controlado o redirigir automáticamente (`redirect('/login')`), impidiendo que 
 * el árbol de componentes hijos (`children`) se renderice o exponga datos sensibles.
 */
async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  // 1. Validación de sesión en el servidor.
  // Si falla, la ejecución se detiene aquí (redirect o throw), protegiendo el contenido.
  const { user } = await requireSession();

  // 2. Inyección de datos del usuario en el Shell.
  // Al obtener el `user` aquí y pasarlo como prop, evitamos que los componentes 
  // hijos (como el Header o el Sidebar) tengan que volver a pedir esta información, 
  // eliminando peticiones redundantes y "waterfalls" de datos.
  return (
    <DashboardShell user={user}>
      {children}
    </DashboardShell>
  )
}
