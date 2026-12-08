import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
          <span className="text-lg font-semibold tracking-tight">FormCraft</span>
          <nav className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Entrar</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Crear cuenta</Link>
            </Button>
          </nav>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
        <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
          Fase 1 · Dashboard
        </span>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Formularios que se adaptan a ti
        </h1>
        <p className="max-w-xl text-balance text-muted-foreground">
          Diseña, personaliza y publica formularios dinámicos con un constructor
          visual. Sin plantillas rígidas.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/register">Empezar gratis</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">Ya tengo cuenta</Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Crea formularios, organízalos y gestiona tus respuestas.
        </p>
      </section>
    </main>
  );
}
