import { Suspense } from "react";

import { DashboardShell, DashboardShellSkeleton } from "@/features/dashboard/components/dashboard-shell";
import { requireSession } from "@/lib/auth-server";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const { user } = await requireSession();

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
