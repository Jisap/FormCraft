import type { FormSchema } from "@/lib/validations/form-schema";

export type FormTemplateId = "blank" | "contact" | "feedback" | "event";

export type FormTemplate = {
  id: FormTemplateId;
  name: string;
  description: string;
  buildSchema: (title: string, description?: string) => FormSchema;
};

const DEFAULT_SETTINGS = {
  submitLabel: "Enviar",
  successMessage: "¡Gracias! Tu respuesta ha sido registrada.",
};

export const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: "blank",
    name: "En blanco",
    description: "Empieza desde cero con una página vacía.",
    buildSchema: (title, description) => ({
      schemaVersion: 1,
      title,
      description: description || undefined,
      settings: DEFAULT_SETTINGS,
      pages: [
        {
          id: "page-1",
          title: "Página 1",
          fields: [],
        },
      ],
      rules: [],
    }),
  },
  {
    id: "contact",
    name: "Contacto",
    description: "Nombre, correo electrónico, asunto y mensaje.",
    buildSchema: (title, description) => ({
      schemaVersion: 1,
      title,
      description: description || "Déjanos tu mensaje y te responderemos pronto.",
      settings: DEFAULT_SETTINGS,
      pages: [
        {
          id: "page-1",
          title: "Datos de contacto",
          fields: [
            {
              id: "field-name",
              type: "text",
              label: "Nombre completo",
              required: true,
              settings: { placeholder: "Tu nombre" },
            },
            {
              id: "field-email",
              type: "email",
              label: "Correo electrónico",
              required: true,
              settings: { placeholder: "tu@correo.com" },
            },
            {
              id: "field-subject",
              type: "text",
              label: "Asunto",
              required: false,
              settings: { placeholder: "¿En qué podemos ayudarte?" },
            },
            {
              id: "field-message",
              type: "textarea",
              label: "Mensaje",
              required: true,
              settings: { placeholder: "Escribe tu consulta..." },
            },
          ],
        },
      ],
      rules: [],
    }),
  },
  {
    id: "feedback",
    name: "Encuesta de satisfacción",
    description: "Valoración general, recomendación y comentarios.",
    buildSchema: (title, description) => ({
      schemaVersion: 1,
      title,
      description: description || "Tu opinión nos ayuda a mejorar.",
      settings: DEFAULT_SETTINGS,
      pages: [
        {
          id: "page-1",
          title: "Tu experiencia",
          fields: [
            {
              id: "field-rating",
              type: "radio",
              label: "¿Cómo valorarías tu experiencia general?",
              required: true,
              options: [
                { id: "opt-1", label: "Excelente", value: "excelente" },
                { id: "opt-2", label: "Buena", value: "buena" },
                { id: "opt-3", label: "Regular", value: "regular" },
                { id: "opt-4", label: "Mejorable", value: "mejorable" },
              ],
              settings: {},
            },
            {
              id: "field-recommend",
              type: "select",
              label: "¿Nos recomendarías a un amigo o compañero?",
              required: true,
              options: [
                { id: "opt-r1", label: "Sí, seguro", value: "si" },
                { id: "opt-r2", label: "Probablemente", value: "probablemente" },
                { id: "opt-r3", label: "No estoy seguro", value: "no-seguro" },
                { id: "opt-r4", label: "No", value: "no" },
              ],
              settings: { placeholder: "Selecciona una opción" },
            },
            {
              id: "field-comments",
              type: "textarea",
              label: "Comentarios adicionales",
              required: false,
              settings: { placeholder: "¿Qué mejorarías?" },
            },
          ],
        },
      ],
      rules: [],
    }),
  },
  {
    id: "event",
    name: "Registro a evento",
    description: "Inscripción de asistentes con modalidad y notas.",
    buildSchema: (title, description) => ({
      schemaVersion: 1,
      title,
      description: description || "Completa tus datos para reservar tu plaza.",
      settings: DEFAULT_SETTINGS,
      pages: [
        {
          id: "page-1",
          title: "Inscripción",
          fields: [
            {
              id: "field-attendee",
              type: "text",
              label: "Nombre y apellidos",
              required: true,
              settings: { placeholder: "Nombre completo" },
            },
            {
              id: "field-email",
              type: "email",
              label: "Correo electrónico",
              required: true,
              settings: { placeholder: "nombre@empresa.com" },
            },
            {
              id: "field-modality",
              type: "radio",
              label: "Modalidad de asistencia",
              required: true,
              options: [
                { id: "opt-m1", label: "Presencial", value: "presencial" },
                { id: "opt-m2", label: "Online", value: "online" },
              ],
              settings: {},
            },
            {
              id: "field-notes",
              type: "textarea",
              label: "Observaciones o necesidades especiales",
              required: false,
              settings: {},
            },
          ],
        },
      ],
      rules: [],
    }),
  },
];

export function getFormTemplate(id?: FormTemplateId): FormTemplate {
  return FORM_TEMPLATES.find((t) => t.id === id) ?? FORM_TEMPLATES[0];
}
