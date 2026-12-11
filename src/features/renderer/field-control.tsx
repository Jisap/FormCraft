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

export type FieldControlProps = InputProps | TextareaProps;

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Control interactivo para un campo del formulario.
 *
 * Renderiza el input real segun el tipo de campo. La validacion y el estado
 * se conectan desde el formulario padre (React Hook Form en pasos siguientes).
 */
export function FieldControl(props: FieldControlProps) {
  const { field } = props;

  const common = {
    id: props.id,
    name: props.name ?? field.id,
    disabled: props.disabled,
    "aria-invalid": props["aria-invalid"],
    "aria-describedby": props["aria-describedby"],
    required: field.required,
  };

  if (field.type === "textarea") {
    const { field: _field, ...rest } = props as TextareaProps;
    return (
      <Textarea
        {...rest}
        {...common}
        rows={4}
        placeholder={readString(field.settings.placeholder)}
      />
    );
  }

  if (
    field.type === "text" ||
    field.type === "email" ||
    field.type === "number" ||
    field.type === "tel" ||
    field.type === "url"
  ) {
    const { field: _field, ...rest } = props as InputProps;
    const typeMap: Record<string, string> = {
      text: "text",
      email: "email",
      number: "number",
      tel: "tel",
      url: "url",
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
    type === "url"
  );
}
