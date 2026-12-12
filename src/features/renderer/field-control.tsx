import type { ComponentPropsWithoutRef } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FormField } from "@/lib/validations/form-schema";

type BaseProps = {
  field: FormField;
  id: string;
  name?: string;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

type InputProps = BaseProps &
  Omit<ComponentPropsWithoutRef<"input">, keyof BaseProps | "type">;

type TextareaProps = BaseProps &
  Omit<ComponentPropsWithoutRef<"textarea">, keyof BaseProps>;

type SelectProps = BaseProps &
  Omit<ComponentPropsWithoutRef<"select">, keyof BaseProps>;

export type FieldControlProps = InputProps | TextareaProps | SelectProps;

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Control interactivo para un campo del formulario.
 *
 * Renderiza el control real segun el tipo de campo. La validacion y el estado
 * se conectan desde el formulario padre (React Hook Form).
 */
export function FieldControl(props: FieldControlProps) {
  const { field } = props;

  const common = {
    id: props.id,
    name: props.name ?? field.id,
    disabled: props.disabled,
    "aria-invalid": props["aria-invalid"],
    "aria-describedby": props["aria-describedby"],
    "aria-required": field.required ? true : undefined,
    required: field.required,
  };

  if (field.type === "textarea") {
    const { field: _field, ...rest } = props as TextareaProps;
    void _field;
    return (
      <Textarea
        {...rest}
        {...common}
        rows={4}
        placeholder={readString(field.settings.placeholder)}
      />
    );
  }

  if (field.type === "select") {
    const { field: _field, ...rest } = props as SelectProps;
    void _field;
    const options = field.options ?? [];
    const placeholder = readString(field.settings.placeholder);
    return (
      <select
        {...rest}
        {...common}
        defaultValue={rest.defaultValue ?? ""}
        className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
      >
        <option value="">{placeholder || "Selecciona una opcion"}</option>
        {options.map((option) => (
          <option key={option.id} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "radio") {
    const { field: _field, id: _id, ...rest } = props as InputProps;
    void _field;
    void _id;
    const options = field.options ?? [];
    const name = common.name;
    return (
      <div
        role="radiogroup"
        aria-labelledby={`${props.id}-label`}
        aria-describedby={common["aria-describedby"]}
        aria-invalid={common["aria-invalid"]}
        aria-required={field.required ? true : undefined}
        className="flex flex-col gap-2"
      >
        {options.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin opciones</p>
        ) : (
          options.map((option) => (
            <label
              key={option.id}
              className="flex items-center gap-2 text-sm"
            >
              <input
                {...rest}
                type="radio"
                name={name}
                value={option.value}
                disabled={common.disabled}
                required={field.required}
                className="size-4 accent-primary"
              />
              <span>{option.label}</span>
            </label>
          ))
        )}
      </div>
    );
  }

  if (field.type === "checkbox") {
    const options = field.options ?? [];
    const name = common.name;
    return (
      <div
        role="group"
        aria-labelledby={`${props.id}-label`}
        aria-describedby={common["aria-describedby"]}
        className="flex flex-col gap-2"
      >
        {options.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin opciones</p>
        ) : (
          options.map((option) => (
            <label
              key={option.id}
              className="flex items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                name={name}
                value={option.value}
                disabled={common.disabled}
                aria-invalid={common["aria-invalid"]}
                className="size-4 accent-primary"
              />
              <span>{option.label}</span>
            </label>
          ))
        )}
      </div>
    );
  }

  if (
    field.type === "text" ||
    field.type === "email" ||
    field.type === "number" ||
    field.type === "tel" ||
    field.type === "url" ||
    field.type === "date" ||
    field.type === "time"
  ) {
    const { field: _field, ...rest } = props as InputProps;
    void _field;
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
      <Input
        {...rest}
        {...common}
        type={typeMap[field.type]}
        placeholder={readString(field.settings.placeholder)}
      />
    );
  }

  // Tipos no soportados todavia: se renderizan en pasos siguientes.
  return null;
}

export function isBasicInputField(type: FormField["type"]): boolean {
  return (
    type === "text" ||
    type === "textarea" ||
    type === "email" ||
    type === "number" ||
    type === "tel" ||
    type === "url" ||
    type === "date" ||
    type === "time"
  );
}

export function isChoiceField(type: FormField["type"]): boolean {
  return type === "select" || type === "radio" || type === "checkbox";
}
