"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildFormResponseSchema } from "@/features/renderer/response-schema";
import type { FormField, FormSchema } from "@/lib/validations/form-schema";

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export type FormRendererProps = {
  schema: FormSchema;
  /** Id de pagina a mostrar. Si no se indica, muestra la primera. */
  pageId?: string;
  /** Muestra todas las paginas en secuencia (modo preview completo). */
  showAllPages?: boolean;
  /** Callback con los valores validados. Si no se pasa, solo muestra exito local. */
  onSubmit?: (values: Record<string, unknown>) => Promise<void> | void;
};

/**
 * Renderiza un FormSchema como formulario interactivo con validacion.
 */
export function FormRenderer({ schema, pageId, showAllPages, onSubmit }: FormRendererProps) {
  const pages = showAllPages
    ? schema.pages
    : [schema.pages.find((p) => p.id === pageId) ?? schema.pages[0]].filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      );

  const zodSchema = buildFormResponseSchema(schema);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, unknown>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(zodSchema as any),
    defaultValues: buildDefaultValues(schema),
    mode: "onBlur",
  });

  const [submitted, setSubmitted] = useState(false);

  async function handleValid(values: Record<string, unknown>) {
    await onSubmit?.(values);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border bg-card p-6 text-center">
        <h2 className="text-xl font-semibold">{schema.title}</h2>
        <p className="text-muted-foreground">{schema.settings.successMessage}</p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit(handleValid)} noValidate>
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
              <FieldBlock
                key={field.id}
                field={field}
                register={register}
                control={control}
                error={errors[field.id]?.message as string | undefined}
              />
            ))}
          </div>
        </section>
      ))}

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : schema.settings.submitLabel}
        </Button>
      </div>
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
    return <input type="hidden" {...register(field.id)} />;
  }

  const controlId = `field-${field.id}`;
  const descriptionId = field.description ? `${controlId}-desc` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const label = (
    <Label id={`${controlId}-label`} htmlFor={field.type === "radio" || field.type === "checkbox" ? undefined : controlId}>
      {field.label}
      {field.required ? <span className="text-destructive"> *</span> : null}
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

  const placeholder = readString(field.settings.placeholder);

  if (field.type === "textarea") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        {description}
        <Textarea
          id={controlId}
          rows={4}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...register(field.id)}
        />
        {errorEl}
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        {description}
        <select
          id={controlId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
          defaultValue=""
          {...register(field.id)}
        >
          <option value="">{placeholder || "Selecciona una opcion"}</option>
          {(field.options ?? []).map((option) => (
            <option key={option.id} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errorEl}
      </div>
    );
  }

  if (field.type === "radio") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        {description}
        <div
          role="radiogroup"
          aria-labelledby={`${controlId}-label`}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="flex flex-col gap-2"
        >
          {(field.options ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin opciones</p>
          ) : (
            (field.options ?? []).map((option) => (
              <label key={option.id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  value={option.value}
                  className="size-4 accent-primary"
                  {...register(field.id)}
                />
                <span>{option.label}</span>
              </label>
            ))
          )}
        </div>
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
                aria-invalid={error ? true : undefined}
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

  if (field.type === "text" || field.type === "email" || field.type === "number" || field.type === "tel" || field.type === "url" || field.type === "date" || field.type === "time") {
    const typeMap: Record<string, string> = {
      text: "text",
      email: "email",
      number: "number",
      tel: "tel",
      url: "url",
      date: "date",
      time: "time",
    };
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        {description}
        <Input
          id={controlId}
          type={typeMap[field.type] ?? "text"}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...register(field.id)}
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
