import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FormField } from "@/lib/validations/form-schema";

/**
 * Previsualización no interactiva de un campo dentro del lienzo.
 *
 * Solo se encarga de la presentación: el registro centralizado sigue siendo
 * la fuente de verdad para el comportamiento. Se oculta a lectores de pantalla
 * porque la fila sortable ya anuncia el tipo y la etiqueta del campo.
 */

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

const INPUT_TYPES: Partial<Record<FormField["type"], string>> = {
  text: "text",
  email: "email",
  number: "number",
  tel: "tel",
  url: "url",
};

export function FieldPreview({ field }: { field: FormField }) {
  const placeholder = readString(field.settings.placeholder);
  const content = readString(field.settings.content);
  const defaultValue = readString(field.settings.value);
  const options = field.options ?? [];
  const description = field.description ? (
    <p className="mb-1 text-xs text-muted-foreground">{field.description}</p>
  ) : null;

  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      {field.type === "heading" ? (
        <p className="truncate text-base font-semibold">{field.label}</p>
      ) : field.type === "info" ? (
        <p className="whitespace-pre-line text-sm text-muted-foreground">
          {content || "Texto informativo"}
        </p>
      ) : field.type === "divider" ? (
        <div className="h-px w-full bg-border" />
      ) : field.type === "hidden" ? (
        <span className="inline-flex max-w-full items-center truncate rounded border bg-muted/50 px-2 py-1 text-xs text-muted-foreground">
          Campo oculto{defaultValue ? `: ${defaultValue}` : ""}
        </span>
      ) : field.type === "textarea" ? (
        <>
          {description}
          <Textarea
            disabled
            rows={2}
            placeholder={placeholder}
            className="resize-none"
          />
        </>
      ) : field.type === "select" ? (
        <>
          {description}
          <select
            disabled
            className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-muted-foreground disabled:cursor-not-allowed"
          >
            <option>{placeholder || "Selecciona una opción"}</option>
            {options.map((option) => (
              <option key={option.id}>{option.label}</option>
            ))}
          </select>
        </>
      ) : field.type === "radio" || field.type === "checkbox" ? (
        <>
          {description}
          {options.length === 0 ? (
            <p className="text-xs italic text-muted-foreground">Sin opciones</p>
          ) : (
            <div className="flex flex-col gap-1">
              {options.map((option) => (
                <span
                  key={option.id}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <input
                    type={field.type === "radio" ? "radio" : "checkbox"}
                    disabled
                    className="size-3.5 accent-primary"
                  />
                  {option.label}
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          {description}
          <Input
            disabled
            type={field.type === "date" || field.type === "time" ? field.type : (INPUT_TYPES[field.type] ?? "text")}
            placeholder={placeholder}
          />
        </>
      )}
    </div>
  );
}
