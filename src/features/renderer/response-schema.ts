import { z } from "zod";

import type { FormField, FormPage, FormSchema } from "@/lib/validations/form-schema";

function isLayoutField(type: FormField["type"]): boolean {
  return type === "heading" || type === "info" || type === "divider";
}

function optionValues(field: FormField): string[] {
  return (field.options ?? []).map((o) => o.value);
}

function fieldValueSchema(field: FormField): z.ZodTypeAny {
  switch (field.type) {
    case "email": {
      let s = z.string();
      if (field.required) {
        s = s.min(1, "Este campo es obligatorio").email("Introduce un correo valido");
      } else {
        // empty string allowed when optional
        return z.union([z.literal(""), z.string().email("Introduce un correo valido")]).optional().default("");
      }
      return s;
    }
    case "url": {
      if (field.required) {
        return z.string().min(1, "Este campo es obligatorio").url("Introduce una URL valida");
      }
      return z.union([z.literal(""), z.string().url("Introduce una URL valida")]).optional().default("");
    }
    case "number": {
      if (field.required) {
        return z
          .string()
          .min(1, "Este campo es obligatorio")
          .refine((v) => !Number.isNaN(Number(v)), "Introduce un numero valido");
      }
      return z
        .string()
        .optional()
        .default("")
        .refine((v) => v === "" || !Number.isNaN(Number(v)), "Introduce un numero valido");
    }
    case "checkbox": {
      const values = optionValues(field);
      let arr: z.ZodTypeAny = z.array(z.string());
      if (values.length > 0) {
        arr = z.array(z.enum(values as [string, ...string[]]));
      }
      if (field.required) {
        return (arr as z.ZodArray<z.ZodString>).min(1, "Selecciona al menos una opcion");
      }
      return arr.default([]);
    }
    case "select":
    case "radio": {
      const values = optionValues(field);
      if (field.required) {
        if (values.length > 0) {
          return z.enum(values as [string, ...string[]], {
            message: "Selecciona una opcion",
          });
        }
        return z.string().min(1, "Este campo es obligatorio");
      }
      if (values.length > 0) {
        return z.union([z.literal(""), z.enum(values as [string, ...string[]])]).optional().default("");
      }
      return z.string().optional().default("");
    }
    case "hidden": {
      // hidden carries its configured value; accept any string
      return z.string().optional().default(typeof field.settings.value === "string" ? field.settings.value : "");
    }
    case "text":
    case "textarea":
    case "tel":
    case "date":
    case "time":
    default: {
      if (field.required) {
        return z.string().min(1, "Este campo es obligatorio");
      }
      return z.string().optional().default("");
    }
  }
}

function addPageFields(shape: Record<string, z.ZodTypeAny>, page: FormPage) {
  for (const field of page.fields) {
    if (isLayoutField(field.type)) continue;
    shape[field.id] = fieldValueSchema(field);
  }
}

/**
 * Genera un esquema Zod para los valores de respuesta de una pagina.
 * Ignora campos de layout (heading/info/divider).
 */
export function buildPageResponseSchema(page: FormPage) {
  const shape: Record<string, z.ZodTypeAny> = {};
  addPageFields(shape, page);
  return z.object(shape);
}

/**
 * Genera un esquema Zod para los valores de respuesta de todo el formulario.
 * Incluye todos los campos de todas las paginas (modo preview completo).
 */
export function buildFormResponseSchema(schema: FormSchema) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const page of schema.pages) {
    addPageFields(shape, page);
  }
  return z.object(shape);
}

export type FormResponseValues = z.infer<ReturnType<typeof buildFormResponseSchema>>;
