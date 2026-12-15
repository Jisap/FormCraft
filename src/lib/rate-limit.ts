type WindowState = {
  count: number;
  resetAt: number;
};

/**
 * Almacén en memoria de ventanas de rate limiting por clave. Suficiente para
 * protección anti-spam básica en un solo despliegue; en entornos distribuidos
 * se recomienda respaldarlo con Redis/Upstash.
 */
const stores = new Map<string, WindowState>();

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

/**
 * Permite como máximo `limit` peticiones por `key` en cada ventana de
 * `windowMs` milisegundos. Devuelve si la petición actual está permitida, cuántas
 * quedan y cuándo se reinicia la ventana.
 */
export function rateLimit({
  key,
  limit,
  windowMs,
}: {
  key: string;
  limit: number;
  windowMs: number;
}): RateLimitResult {
  const now = Date.now();

  let state = stores.get(key);
  if (!state || now >= state.resetAt) {
    state = { count: 0, resetAt: now + windowMs };
    stores.set(key, state);
  }

  if (state.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: state.resetAt };
  }

  state.count += 1;
  return { allowed: true, remaining: limit - state.count, resetAt: state.resetAt };
}
