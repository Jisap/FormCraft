import type { FormStatus } from "@/generated/prisma/enums";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type FormSummary = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: FormStatus;
  updatedAt: string;
  responseCount: number;
};

export type DashboardData = {
  totals: {
    forms: number;
    published: number;
    drafts: number;
    responses: number;
    visits: number;
    conversion: number;
  };
  recentForms: FormSummary[];
};
