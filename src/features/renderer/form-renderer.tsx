"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  FieldControl,
  isBasicInputField,
} from "@/features/renderer/field-control";
import { buildFormResponseSchema } from "@/lib/validations/form-response";
import { getHiddenFieldIds } from "@/lib/validations/condition-engine";
import type { FormField, FormSchema } from "@/lib/validations/form-schema";

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Resolver de react-hook-form que valida solo los campos visibles según las
 * reglas condicionales y los valores actuales. Se evalúa en cada validación
 * porque la visibilidad depende de los datos del formulario.
 */
function conditionalResolver(schema: FormSchema) {
  return (data: unknown, ctx: unknown, opts: unknown) => {
    const values = data as Record<string, unknown>;
    const hidden = getHiddenFieldIds(schema.rules, values);
    const visibleSchema = {
      ...schema,
      pages: schema.pages.map((page) => ({
        ...page,
        fields: page.fields.filter((field) => !hidden.has(field.id)),
      })),
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return zodResolver(buildFormResponseSchema(visibleSchema) as any)(
      data,
      ctx,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      opts as any,
    );
  };
}

export type FormRendererProps = {
  schema: FormSchema;
  /** Id de pagina a mostrar. Si no se indica, muestra la primera. */
  pageId?: string;
  /** Muestra todas las paginas en secuencia (modo preview completo). */
  showAllPages?: boolean;
  /**
   * Navegacion paso a paso entre paginas. Solo tiene efecto con mas de una
   * pagina; el envio final valida el formulario completo.
   */
  paginate?: boolean;
  /** Callback con los valores validados. Si no se pasa, solo muestra exito local. */
  onSubmit?: (values: Record<string, unknown>) => Promise<void> | void;
};

/**
 * Renderiza un FormSchema como formulario interactivo con validacion.
 *
 * Las reglas condicionales (`schema.rules`) se evalúan con los valores
 * actuales: los campos ocultos no se renderizan, no se validan y no se
 * envían al guardar.
 */
export function FormRenderer({
  schema,
  pageId,
  showAllPages,
  paginate,
  onSubmit,
}: FormRendererProps) {
  const paginated = Boolean(paginate) && schema.pages.length > 1;
  const initialPageIndex = Math.max(
    0,
    pageId ? schema.pages.findIndex((p) => p.id === pageId) : 0,
  );
  const [currentPageIndex, setCurrentPageIndex] = useState(initialPageIndex);
  const safePageIndex = Math.min(currentPageIndex, schema.pages.length - 1);

  const pages = showAllPages || paginated
    ? schema.pages
    : [schema.pages.find((p) => p.id === pageId) ?? schema.pages[0]].filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      );

  const {
    register,
    control,
    handleSubmit,
    trigger,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, unknown>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: conditionalResolver(schema) as any,
    defaultValues: buildDefaultValues(schema),
    mode: "onBlur",
  });

  const values = useWatch({ control }) as Record<string, unknown>;

  // Campos ocultos según las reglas condicionales y los valores actuales.
  const hiddenFieldIds = getHiddenFieldIds(schema.rules, values);

  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleValid(allValues: Record<string, unknown>) {
    setSubmitError(null);
    try {
      // Los campos ocultos por reglas condicionales nunca se envían.
      const visibleValues = Object.fromEntries(
        Object.entries(allValues).filter(
          ([key]) => !hiddenFieldIds.has(key),
        ),
      );
      await onSubmit?.(visibleValues);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : "No se pudo enviar el formulario. Inténtalo de nuevo.",
      );
    }
  }

  function handleInvalid(formErrors: typeof errors) {
    if (!paginated) return;

    const firstErrorId = Object.keys(formErrors)[0];
    if (!firstErrorId) return;

    const errorPageIndex = schema.pages.findIndex((page) =>
      page.fields.some((field) => field.id === firstErrorId),
    );
    if (errorPageIndex < 0) return;

    setCurrentPageIndex(errorPageIndex);
    // El campo puede estar en una pagina oculta: enfocarlo tras el render.
    window.setTimeout(() => setFocus(firstErrorId), 0);
  }

  async function handleNextPage() {
    const page = schema.pages[safePageIndex];
    const fieldIds = page.fields
      .filter((field) => field.type !== "heading" && field.type !== "info" && field.type !== "divider")
      .filter((field) => !hiddenFieldIds.has(field.id))
      .map((field) => field.id);
    const valid = await trigger(fieldIds);
    if (valid) {
      setCurrentPageIndex((index) => Math.min(index + 1, schema.pages.length - 1));
    }
  }

  function handlePreviousPage() {
    setCurrentPageIndex((index) => Math.max(index - 1, 0));
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 rounded-xl border bg-primary/5 p-8 text-center animate-enter"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary ring-1 ring-primary/20">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="text-xl font-semibold">{schema.title}</h2>
        <p className="max-w-md text-muted-foreground">
          {schema.settings.successMessage}
        </p>
      </div>
    );
  }

  const isFirstPage = safePageIndex === 0;
  const isLastPage = safePageIndex >= schema.pages.length - 1;

  return (
    <form
      className="flex flex-col gap-6"
      aria-busy={isSubmitting || undefined}
      onSubmit={handleSubmit(handleValid, handleInvalid)}
      noValidate
    >
      <div className="flex flex-col gap-1.5 border-b pb-5">
        <h2 className="text-2xl font-semibold tracking-tight text-balance">
          {schema.title}
        </h2>
        {schema.description ? (
          <p className="text-muted-foreground">{schema.description}</p>
        ) : null}
      </div>

      {paginated && schema.pages.length > 1 ? (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-chart-2 transition-all duration-300"
            style={{ width: `${((safePageIndex + 1) / schema.pages.length) * 100}%` }}
          />
        </div>
      ) : null}

      {pages.map((page, pageIndex) => (
        <section
          key={page.id}
          data-page-id={page.id}
          className="flex flex-col gap-5"
          hidden={paginated && pages.length > 1 && pageIndex !== safePageIndex}
        >
          {schema.pages.length > 1 ? (
            <div className="flex flex-col gap-0.5">
              <p className="text-xs font-medium uppercase tracking-wide text-primary">
                Pagina {showAllPages || paginated ? pageIndex + 1 : schema.pages.findIndex((p) => p.id === page.id) + 1} de {schema.pages.length}
              </p>
              <h3 className="text-base font-semibold">{page.title}</h3>
            </div>
          ) : null}

          <div className="flex flex-col gap-4">
            {page.fields.map((field) => {
              if (hiddenFieldIds.has(field.id)) return null;
              return (
                <FieldBlock
                  key={field.id}
                  field={field}
                  register={register}
                  control={control}
                  error={errors[field.id]?.message as string | undefined}
                />
              );
            })}
          </div>
        </section>
      ))}

      {submitError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {submitError}
        </p>
      ) : null}

      {paginated ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handlePreviousPage}
            disabled={isFirstPage || isSubmitting}
          >
            Anterior
          </Button>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            Paso {safePageIndex + 1} de {schema.pages.length}
          </p>
          {isLastPage ? (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Enviando..." : schema.settings.submitLabel}
            </Button>
          ) : (
            <Button type="button" onClick={handleNextPage} disabled={isSubmitting}>
              Siguiente
            </Button>
          )}
        </div>
      ) : (
        <div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Enviando..." : schema.settings.submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}

type FieldBlockProps = {
  field: FormField;
  register: ReturnType<typeof useForm<Record<string, unknown>>>["register"];
  control: ReturnType<typeof useForm<Record<string, unknown>>>["control"];
  error?: string;
};

function FieldBlock({ field, register, control, error }: FieldBlockProps) {
  if (field.type === "heading") {
    const level = field.settings.level;
    if (level === "h3") {
      return <h3 className="text-lg font-semibold">{field.label}</h3>;
    }
    if (level === "h4") {
      return <h4 className="text-base font-semibold">{field.label}</h4>;
    }
    return <h2 className="text-xl font-semibold">{field.label}</h2>;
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
    return <input id={`field-${field.id}`} type="hidden" {...register(field.id)} />;
  }

  const controlId = `field-${field.id}`;
  const descriptionId = field.description ? `${controlId}-desc` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const isGroup = field.type === "radio" || field.type === "checkbox";
  const requiredMarker = field.required ? (
    <>
      <span aria-hidden="true" className="text-destructive"> *</span>
      <span className="sr-only"> (obligatorio)</span>
    </>
  ) : null;

  const label = isGroup ? (
    <p id={`${controlId}-label`} className="text-sm font-medium">
      {field.label}
      {requiredMarker}
    </p>
  ) : (
    <Label id={`${controlId}-label`} htmlFor={controlId}>
      {field.label}
      {requiredMarker}
    </Label>
  );

  const description = field.description ? (
    <p id={descriptionId} className="text-sm text-muted-foreground">
      {field.description}
    </p>
  ) : null;

  const errorEl = error ? (
    <p id={errorId} role="alert" className="text-sm text-destructive">
      {error}
    </p>
  ) : null;

  if (isBasicInputField(field.type) || field.type === "select" || field.type === "radio") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        {description}
        <FieldControl
          field={field}
          id={controlId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...register(field.id)}
        />
        {errorEl}
      </div>
    );
  }

  if (field.type === "checkbox") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        {description}
        <Controller
          control={control}
          name={field.id}
          defaultValue={[]}
          render={({ field: rhfField }) => {
            const selected = Array.isArray(rhfField.value) ? (rhfField.value as string[]) : [];
            return (
              <div
                role="group"
                aria-labelledby={`${controlId}-label`}
                aria-describedby={describedBy}
                className="flex flex-col gap-2"
              >
                {(field.options ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">Sin opciones</p>
                ) : (
                  (field.options ?? []).map((option) => {
                    const checked = selected.includes(option.value);
                    return (
                      <label key={option.id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          value={option.value}
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              rhfField.onChange([...selected, option.value]);
                            } else {
                              rhfField.onChange(selected.filter((v) => v !== option.value));
                            }
                          }}
                          onBlur={rhfField.onBlur}
                          className="size-4 accent-primary"
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })
                )}
              </div>
            );
          }}
        />
        {errorEl}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label}
      {description}
      <p className="text-sm text-muted-foreground">Tipo de campo no soportado: {field.type}</p>
    </div>
  );
}

function buildDefaultValues(schema: FormSchema): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const page of schema.pages) {
    for (const field of page.fields) {
      if (field.type === "heading" || field.type === "info" || field.type === "divider") continue;
      if (field.type === "checkbox") {
        values[field.id] = [];
      } else if (field.type === "hidden") {
        values[field.id] = typeof field.settings.value === "string" ? field.settings.value : "";
      } else {
        values[field.id] = "";
      }
    }
  }
  return values;
}

