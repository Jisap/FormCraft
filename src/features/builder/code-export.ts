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
