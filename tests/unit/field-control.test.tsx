import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldControl, isBasicInputField } from "@/features/renderer/field-control";
import { createField } from "@/features/builder/registry";
import type { FieldType, FormField } from "@/lib/validations/form-schema";

function makeField(type: FieldType, overrides: Partial<FormField> = {}): FormField {
  return { ...createField(type), ...overrides };
}

describe("FieldControl (basic types)", () => {
  it("renderiza text como input de texto con placeholder", () => {
    const field = makeField("text", {
      id: "f1",
      settings: { placeholder: "Tu nombre" },
    });
    render(<FieldControl field={field} id="f1" />);
    const input = screen.getByPlaceholderText("Tu nombre");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("id", "f1");
  });

  it("renderiza email como input email", () => {
    const field = makeField("email", { id: "f2" });
    render(<FieldControl field={field} id="f2" />);
    const input = document.getElementById("f2") as HTMLInputElement;
    expect(input.type).toBe("email");
  });

  it("renderiza number como input number", () => {
    const field = makeField("number", { id: "f3" });
    render(<FieldControl field={field} id="f3" />);
    const input = document.getElementById("f3") as HTMLInputElement;
    expect(input.type).toBe("number");
  });

  it("renderiza tel como input tel", () => {
    const field = makeField("tel", { id: "f4" });
    render(<FieldControl field={field} id="f4" />);
    const input = document.getElementById("f4") as HTMLInputElement;
    expect(input.type).toBe("tel");
  });

  it("renderiza url como input url", () => {
    const field = makeField("url", { id: "f5" });
    render(<FieldControl field={field} id="f5" />);
    const input = document.getElementById("f5") as HTMLInputElement;
    expect(input.type).toBe("url");
  });

  it("renderiza textarea como textarea con placeholder", () => {
    const field = makeField("textarea", {
      id: "f6",
      settings: { placeholder: "Escribe aqui" },
    });
    render(<FieldControl field={field} id="f6" />);
    const textarea = screen.getByPlaceholderText("Escribe aqui");
    expect(textarea.tagName.toLowerCase()).toBe("textarea");
  });

  it("marca required y aria-invalid cuando corresponde", () => {
    const field = makeField("text", { id: "f7", required: true });
    render(<FieldControl field={field} id="f7" aria-invalid={true} aria-describedby="err" />);
    const input = document.getElementById("f7") as HTMLInputElement;
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "err");
  });

  it("devuelve null para tipos de layout/no soportados aun como input basico", () => {
    const field = makeField("heading", { id: "f8" });
    const { container } = render(<FieldControl field={field} id="f8" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("isBasicInputField identifica los tipos basicos", () => {
    const basics: FieldType[] = ["text", "textarea", "email", "number", "tel", "url", "date", "time"];
    for (const t of basics) expect(isBasicInputField(t)).toBe(true);
    expect(isBasicInputField("select")).toBe(false);
    expect(isBasicInputField("heading")).toBe(false);
  });
});

