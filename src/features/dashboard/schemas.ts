import { z } from "zod";

export const createFormInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "El título es obligatorio.")
    .max(120, "El título no puede superar los 120 caracteres."),
});

export const renameFormInputSchema = createFormInputSchema.extend({
  id: z.string().min(1, "Falta el identificador del formulario."),
});

export const formIdInputSchema = z.object({
  id: z.string().min(1, "Falta el identificador del formulario."),
});

export type CreateFormInput = z.infer<typeof createFormInputSchema>;
export type RenameFormInput = z.infer<typeof renameFormInputSchema>;
