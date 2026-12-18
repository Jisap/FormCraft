import type { FormField, FormSchema } from "@/lib/validations/form-schema";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHtmlField(field: FormField): string {
  const label = escapeHtml(field.label);
  const placeholder =
    typeof field.settings?.placeholder === "string"
      ? ` placeholder="${escapeHtml(field.settings.placeholder)}"`
      : "";
  const req = field.required ? " required" : "";

  switch (field.type) {
    case "heading":
      return `  <h3>${label}</h3>`;
    case "info":
      return `  <p>${label}</p>`;
    case "divider":
      return `  <hr />`;
    case "hidden":
      return `  <input type="hidden" name="${escapeHtml(field.id)}" />`;
    case "textarea":
      return `  <div>\n    <label for="${escapeHtml(field.id)}">${label}</label>\n    <textarea id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}"${placeholder}${req}></textarea>\n  </div>`;
    case "select": {
      const options = (field.options ?? [])
        .map(
          (opt) =>
            `      <option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`,
        )
        .join("\n");
      return `  <div>\n    <label for="${escapeHtml(field.id)}">${label}</label>\n    <select id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}"${req}>\n${options}\n    </select>\n  </div>`;
    }
    case "radio":
    case "checkbox": {
      const items = (field.options ?? [])
        .map(
          (opt) =>
            `    <label><input type="${field.type}" name="${escapeHtml(field.id)}" value="${escapeHtml(opt.value)}"${req} /> ${escapeHtml(opt.label)}</label>`,
        )
        .join("\n");
      return `  <fieldset>\n    <legend>${label}</legend>\n${items}\n  </fieldset>`;
    }
    default: {
      const inputType =
        field.type === "email" ||
        field.type === "number" ||
        field.type === "tel" ||
        field.type === "url" ||
        field.type === "date" ||
        field.type === "time"
          ? field.type
          : "text";
      return `  <div>\n    <label for="${escapeHtml(field.id)}">${label}</label>\n    <input id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}" type="${inputType}"${placeholder}${req} />\n  </div>`;
    }
  }
}

export function generateHtmlForm(schema: FormSchema): string {
  const fieldsHtml = schema.pages
    .flatMap((page) => page.fields.map(renderHtmlField))
    .join("\n");

  const title = `  <h2>${escapeHtml(schema.title)}</h2>`;
  const desc = schema.description
    ? `\n  <p>${escapeHtml(schema.description)}</p>`
    : "";
  const submitLabel = escapeHtml(schema.settings.submitLabel || "Enviar");

  return `<form method="post">\n${title}${desc}\n${fieldsHtml}\n  <button type="submit">${submitLabel}</button>\n</form>`;
}

function zodRuleForField(field: FormField): string {
  if (field.type === "checkbox") {
    return field.required
      ? `z.array(z.string()).min(1, "Campo obligatorio")`
      : `z.array(z.string()).optional()`;
  }
  if (field.type === "email") {
    return field.required
      ? `z.string().email("Correo no válido")`
      : `z.string().email("Correo no válido").optional().or(z.literal(""))`;
  }
  if (field.type === "number") {
    return field.required
      ? `z.coerce.number()`
      : `z.coerce.number().optional()`;
  }
  return field.required
    ? `z.string().min(1, "Campo obligatorio")`
    : `z.string().optional()`;
}

export function generateReactForm(schema: FormSchema): string {
  const fields = schema.pages
    .flatMap((p) => p.fields)
    .filter((f) => f.type !== "heading" && f.type !== "info" && f.type !== "divider");

  const zodEntries = fields
    .map((f) => `  ${JSON.stringify(f.id)}: ${zodRuleForField(f)},`)
    .join("\n");

  const jsxFields = fields
    .map((f) => {
      const id = JSON.stringify(f.id);
      const label = escapeHtml(f.label);
      if (f.type === "textarea") {
        return `      <div>\n        <label htmlFor=${id}>${label}</label>\n        <textarea id=${id} {...register(${id})} />\n        {errors[${id}] && <p>{errors[${id}]?.message}</p>}\n      </div>`;
      }
      if (f.type === "select") {
        const opts = (f.options ?? [])
          .map((o) => `          <option value=${JSON.stringify(o.value)}>${escapeHtml(o.label)}</option>`)
          .join("\n");
        return `      <div>\n        <label htmlFor=${id}>${label}</label>\n        <select id=${id} {...register(${id})}>\n${opts}\n        </select>\n        {errors[${id}] && <p>{errors[${id}]?.message}</p>}\n      </div>`;
      }
      return `      <div>\n        <label htmlFor=${id}>${label}</label>\n        <input id=${id} {...register(${id})} />\n        {errors[${id}] && <p>{errors[${id}]?.message}</p>}\n      </div>`;
    })
    .join("\n");

  const submitLabel = escapeHtml(schema.settings.submitLabel || "Enviar");

  return `"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
${zodEntries}
});

type FormValues = z.infer<typeof formSchema>;

export function ExportedForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  function onSubmit(values: FormValues) {
    console.log(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2>${escapeHtml(schema.title)}</h2>
${jsxFields}
      <button type="submit">${submitLabel}</button>
    </form>
  );
}
`;
}
