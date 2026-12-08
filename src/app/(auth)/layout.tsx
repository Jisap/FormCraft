import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/30">
      <header className="flex h-16 items-center justify-center border-b bg-background">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Sparkles className="size-5" />
          FormCraft
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          {children}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        FormCraft · Formularios dinámicos
      </footer>
    </div>
  );
}
