"use client";

import { submitFormResponse } from "@/features/publication/actions";
import { FormRenderer } from "@/features/renderer/form-renderer";
import type { FormSchema } from "@/lib/validations/form-schema";

type PublicFormProps = {
  slug: string;
  schema: FormSchema;
};

/**
 * Une el renderer con la Server Action pública. La acción resuelve la versión
 * publicada en el servidor; este componente solo envía el slug y las respuestas.
 */
export function PublicForm({ slug, schema }: PublicFormProps) {
  return (
    <FormRenderer
      schema={schema}
      paginate
      onSubmit={async (values) => {
        const result = await submitFormResponse({ slug, answers: values });
        if (!result.ok) {
          throw new Error(result.error);
        }
        const redirectUrl = schema.settings.redirectUrl?.trim();
        if (redirectUrl && typeof window !== "undefined") {
          window.location.assign(redirectUrl);
        }
      }}
    />
  );
}
