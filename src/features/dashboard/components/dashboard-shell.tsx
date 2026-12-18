import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { DashboardNav } from "@/features/dashboard/components/dashboard-nav";
import { UserMenu } from "@/features/dashboard/components/user-menu";

type DashboardShellProps = {
  user: { name: string; email: string };
  children: React.ReactNode;
};

export function DashboardShell({ user, children }: DashboardShellProps) {
  return (
    <div className="flex min-h-dvh bg-app">
      <aside className="sticky top-0 hidden h-dvh w-64 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-16 items-center gap-2 border-b px-5 font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
            <Sparkles className="size-4" />
          </span>
          FormCraft
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <DashboardNav />
        </div>

        <div className="border-t p-2">
          <UserMenu name={user.name} email={user.email} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-sidebar/95 px-4 backdrop-blur-sm md:hidden">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-3.5" />
            </span>
            FormCraft
          </Link>
          <UserMenu name={user.name} email={user.email} />
        </header>

        <div className="border-b bg-sidebar/95 px-3 py-2 backdrop-blur-sm md:hidden">
          <DashboardNav orientation="horizontal" />
        </div>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}

export function DashboardShellSkeleton() {
  return (
    <div className="flex min-h-dvh bg-app">
      <aside className="hidden w-64 flex-col gap-4 border-r bg-sidebar p-4 md:flex">
        <Skeleton className="h-6 w-32" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </aside>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
