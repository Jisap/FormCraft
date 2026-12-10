import {
  FORM_SCHEMA_VERSION,
  formSchema,
  type FormSchema,
} from "@/lib/validations/form-schema";

export const MAX_FORM_TITLE_LENGTH = 120;

export const MAX_FORM_DESCRIPTION_LENGTH = 500;

const MAX_SLUG_BASE_LENGTH = 48;

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
});

/**
 * Convierte un título en una base de slug: minúsculas, sin acentos y con
 * guiones. Devuelve `formulario` si no queda ningún carácter válido.
 */
export function slugify(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_BASE_LENGTH)
    .replace(/-+$/g, "");

  return slug || "formulario";
}

export function createSlugSuffix(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

/**
 * Genera un slug único añadiendo un sufijo aleatorio. El llamador debe
 * reintentar si Prisma devuelve una violación de unicidad.
 */
export function buildFormSlug(title: string): string {
  return `${slugify(title)}-${createSlugSuffix()}`;
}

export function buildDuplicateTitle(title: string): string {
  const copy = `Copia de ${title}`;

  if (copy.length <= MAX_FORM_TITLE_LENGTH) {
    return copy;
  }

  return copy.slice(0, MAX_FORM_TITLE_LENGTH).trimEnd();
}

/**
 * Esquema inicial válido para un formulario recién creado (una página vacía).
 */
export function buildDefaultFormSchema(title: string): FormSchema {
  return formSchema.parse({
    schemaVersion: FORM_SCHEMA_VERSION,
    title,
    pages: [
      {
        id: "page-1",
        title: "Página 1",
        fields: [],
      },
    ],
  });
}

/**
 * Mantiene el título del borrador sincronizado con el título del formulario.
 * Si el JSON no tiene la forma esperada, se devuelve sin tocar.
 */
export function updateDraftSchemaTitle(draft: unknown, title: string): unknown {
  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    return draft;
  }

  return { ...(draft as Record<string, unknown>), title };
}

/**
 * Sincroniza los metadatos editables del formulario con el borrador. La
 * descripción vacía se elimina del JSON para no dejar cadenas en blanco.
 */
export function updateDraftSchemaDetails(
  draft: unknown,
  details: { title: string; description?: string | null },
): unknown {
  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    return draft;
  }

  const next: Record<string, unknown> = {
    ...(draft as Record<string, unknown>),
    title: details.title,
  };
  const description = details.description?.trim();

  if (description) {
    next.description = description;
  } else {
    delete next.description;
  }

  return next;
}

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}
