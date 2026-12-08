import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

/**
 * Lee la sesión actual desde los headers de la petición.
 * Debe llamarse en Server Components, Server Actions o Route Handlers.
 */
export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * Exige una sesión válida. Si no existe, redirige a `/login`.
 */
export async function requireSession() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}
