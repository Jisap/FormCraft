import type { Metadata } from "next";

import { BuilderShell } from "@/features/builder/components/builder-shell";
import { getFormForEditor } from "@/features/builder/queries";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Editor",
};

type EditorPageProps = {
  params: Promise<{ formId: string }>;
};

export default async function EditorPage({ params }: EditorPageProps) {
  const { formId } = await params;
  const { user } = await requireSession();
  const form = await getFormForEditor(formId, user.id);

  return <BuilderShell form={form} />;
}
