import type { ComponentProps } from "react";

import type { FormStatus } from "@/generated/prisma/enums";
import type { Badge } from "@/components/ui/badge";

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>["variant"]>;

type StatusMeta = {
  label: string;
  variant: BadgeVariant;
};

export const FORM_STATUS_META: Record<FormStatus, StatusMeta> = {
  DRAFT: { label: "Borrador", variant: "secondary" },
  PUBLISHED: { label: "Publicado", variant: "success" },
  ARCHIVED: { label: "Archivado", variant: "outline" },
};
