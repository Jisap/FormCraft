import type { FormStatus } from "@/generated/prisma/enums";

type StatusMeta = {
  label: string;
  variant: "default" | "secondary" | "outline";
};

export const FORM_STATUS_META: Record<FormStatus, StatusMeta> = {
  DRAFT: { label: "Borrador", variant: "secondary" },
  PUBLISHED: { label: "Publicado", variant: "default" },
  ARCHIVED: { label: "Archivado", variant: "outline" },
};
