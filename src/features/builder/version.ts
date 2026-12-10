/**
 * Convierte la versión que envía el cliente (ISO de `Form.updatedAt`) en una
 * fecha válida. Devuelve `null` si falta o no es parseable, para que la Server
 * Action rechace guardados sin control de concurrencia.
 */
export function parseSchemaVersion(value: unknown): Date | null {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
