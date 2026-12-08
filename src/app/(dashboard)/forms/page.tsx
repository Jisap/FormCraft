import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { FormsView } from "@/features/dashboard/components/forms-view";
import { getFormsForUser } from "@/features/dashboard/queries";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Formularios",
};

export default async function FormsPage() {
  const { user } = await requireSession();
  const forms = await getFormsForUser(user.id);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Formularios"
        description="Crea, renombra, duplica o elimina tus formularios."
      />
      <FormsView forms={forms} />
    </div>
  );
}
