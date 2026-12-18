import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Layers3,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const HIGHLIGHTS = [
  { icon: WandSparkles, label: "Constructor visual sin código" },
  { icon: Layers3, label: "Reglas condicionales" },
  { icon: CheckCircle2, label: "Respuestas y métricas en vivo" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-app">
      <header className="flex h-16 items-center justify-center border-b bg-sidebar/80 px-6 backdrop-blur-sm sm:justify-start">
        <Link
          href="/"
          className="mx-auto flex items-center gap-2 font-semibold tracking-tight sm:mx-0"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
            <Sparkles className="size-4" />
          </span>
          FormCraft
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <section className="hidden flex-col gap-6 animate-enter lg:flex">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="size-3" />
              Tus formularios, tus reglas
            </span>
            <h2 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
              Crea formularios que se sientan como tuyos.
            </h2>
            <p className="max-w-md text-lg text-muted-foreground">
              Diseña cada pregunta, decide qué se muestra y observa cómo llegan
              las respuestas. Todo en un mismo lugar.
            </p>
            <ul className="flex flex-col gap-3">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                    <Icon className="size-4" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
            <Button variant="ghost" size="sm" asChild className="w-fit">
              <Link href="/">
                Conoce FormCraft
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </section>

          <section className="mx-auto w-full max-w-md animate-enter-delay-1">
            <div className="rounded-2xl border bg-card p-6 text-card-foreground surface-glow sm:p-8">
              {children}
            </div>
          </section>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        FormCraft · Formularios dinámicos
      </footer>
    </div>
  );
}
