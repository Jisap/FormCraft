import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";


// El [...all] es un catch-all route handler de Next.js. 
// Atrapa cualquier petición que empiece por /api/auth/, sin importar qué venga después.

// Este archivo delega todo a auth.handler de Better Auth.
// No importa si la petición es /api/auth/sign-in/email, 
// /api/auth/sign-up/email o /api/auth/sign-out: 
// todas llegan al mismo handler.

export const { GET, POST } = toNextJsHandler(auth);
