import { FieldControl, isBasicInputField, isChoiceField } from "@/features/renderer/field-control";
import type { FormField, FormSchema } from "@/lib/validations/form-schema";
import { Label } from "@/components/ui/label";

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isLayoutField(type: FormField["type"]): boolean {
  return type === "heading" || type === "info" || type === "divider" || type === "hidden";
}

function FieldBlock({ field }: { field: FormField }) {
  if (field.type === "heading") {
    return <h3 className="text-lg font-semibold">{field.label}</h3>;
  }

  if (field.type === "info") {
    const content = readString(field.settings.content);
    return (
      <p className="whitespace-pre-line text-sm text-muted-foreground">
        {content || field.label}
      </p>
    );
  }

  if (field.type === "divider") {
    return <hr className="border-border" />;
  }

  if (field.type === "hidden") {
    return <input type="hidden" name={field.id} value={readString(field.settings.value)} />;
  }

  const controlId = `field-${field.id}`;
  const descriptionId = field.description ? `${controlId}-desc` : undefined;
  const showLabel = true;

  return (
    <div className="flex flex-col gap-1.5">
      {showLabel ? (
        <Label id={`${controlId}-label`} htmlFor={controlId}>
          {field.label}
          {field.required ? <span className="text-destructive">*</span> : null}
        </Label>
      ) : null}
      {field.description ? (
        <p id={descriptionId} className="text-sm text-muted-foreground">
          {field.description}
        </p>
      ) : null}
      {isBasicInputField(field.type) || isChoiceField(field.type) ? (
        <FieldControl
          field={field}
          id={controlId}
          aria-describedby={descriptionId}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Tipo de campo no soportado: {field.type}
        </p>
      )}
    </div>
  );
}

export type FormRendererProps = {
  schema: FormSchema;
  /** Id de pagina a mostrar. Si no se indica, muestra la primera. */
  pageId?: string;
  /** Muestra todas las paginas en secuencia (modo preview completo). */
  showAllPages?: boolean;
};

/**
 * Renderiza un FormSchema como formulario interactivo (estructura).
 * La validacion/envio se conectan en pasos posteriores.
 */
export function FormRenderer({ schema, pageId, showAllPages }: FormRendererProps) {
  const pages = showAllPages
    ? schema.pages
    : [schema.pages.find((p) => p.id === pageId) ?? schema.pages[0]].filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">{schema.title}</h2>
        {schema.description ? (
          <p className="text-muted-foreground">{schema.description}</p>
        ) : null}
      </div>

      {pages.map((page, pageIndex) => (
        <section key={page.id} className="flex flex-col gap-5">
          {schema.pages.length > 1 ? (
            <div className="flex flex-col gap-0.5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Pagina {showAllPages ? pageIndex + 1 : schema.pages.findIndex((p) => p.id === page.id) + 1} de {schema.pages.length}
              </p>
              <h3 className="text-base font-medium">{page.title}</h3>
            </div>
          ) : null}

          <div className="flex flex-col gap-4">
            {page.fields.map((field) => (
              <FieldBlock key={field.id} field={field} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
