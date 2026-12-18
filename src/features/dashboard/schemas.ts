import { z } from "zod";

import { MAX_FORM_DESCRIPTION_LENGTH } from "./lib";

export const createFormInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "El título es obligatorio.")
    .max(120, "El título no puede superar los 120 caracteres."),
  templateId: z.enum(["blank", "contact", "feedback", "event"]).optional(),
  importedSchema: z.unknown().optional(),
});

export const renameFormInputSchema = createFormInputSchema.extend({
  id: z.string().min(1, "Falta el identificador del formulario."),
});

export const updateFormDetailsInputSchema = createFormInputSchema.extend({
  id: z.string().min(1, "Falta el identificador del formulario."),
  description: z
    .string()
    .trim()
    .max(
      MAX_FORM_DESCRIPTION_LENGTH,
      `La descripción no puede superar los ${MAX_FORM_DESCRIPTION_LENGTH} caracteres.`,
    )
    .optional(),
});

export const formIdInputSchema = z.object({
  id: z.string().min(1, "Falta el identificador del formulario."),
});

export type CreateFormInput = z.infer<typeof createFormInputSchema>;
export type RenameFormInput = z.infer<typeof renameFormInputSchema>;
