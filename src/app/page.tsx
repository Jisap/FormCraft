import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers3,
  Send,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: WandSparkles,
    title: "Constructor visual",
    description:
      "Añade, arrastra y configura campos sin escribir una línea de código.",
    accent: "bg-primary/10 text-primary ring-primary/15",
  },
  {
    icon: Layers3,
    title: "Lógica condicional",
    description:
      "Muestra u oculta preguntas según las respuestas anteriores.",
    accent: "bg-chart-2/12 text-chart-2 ring-chart-2/20",
  },
  {
    icon: Send,
    title: "Publicación instantánea",
    description:
      "Comparte una URL pública y recibe respuestas con métricas en vivo.",
    accent: "bg-success/12 text-success ring-success/20",
  },
];

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col bg-hero">
      <header className="border-b border-border/60 bg-background/60 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
              <Sparkles className="size-4" />
            </span>
            FormCraft
          </Link>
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

      <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div className="flex flex-col items-start gap-6 animate-enter">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-medium text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            Constructor de formularios dinámicos
          </span>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Formularios que se adaptan a ti
          </h1>
          <p className="max-w-lg text-lg text-pretty text-muted-foreground">
            Diseña, personaliza y publica formularios con un constructor visual.
            Sin plantillas rígidas y sin complicaciones.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/register">
                Empezar gratis
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Ya tengo cuenta</Link>
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {["Sin tarjeta de crédito", "Edición en tiempo real"].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div
          className="relative mx-auto w-full max-w-md animate-enter-delay-1 lg:max-w-none"
          aria-hidden="true"
        >
          <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary/15 via-transparent to-chart-2/15 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border bg-card p-2 shadow-xl shadow-primary/10">
            <div className="flex items-center gap-1.5 border-b px-4 py-3">
              <span className="size-2.5 rounded-full bg-destructive/50" />
              <span className="size-2.5 rounded-full bg-chart-4/60" />
              <span className="size-2.5 rounded-full bg-success/60" />
              <span className="ml-3 text-xs font-medium text-muted-foreground">
                Constructor · Encuesta de feedback
              </span>
            </div>
            <div className="grid gap-3 p-4 sm:grid-cols-[120px_1fr]">
              <div className="hidden flex-col gap-2 sm:flex">
                {["Texto", "Correo", "Opción múltiple", "Escala"].map(
                  (field, index) => (
                    <div
                      key={field}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                        index === 0
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      {field}
                    </div>
                  ),
                )}
              </div>
              <div className="flex flex-col gap-3 rounded-xl border bg-background/60 p-4">
                <p className="text-sm font-semibold">¿Qué te pareció el producto?</p>
                <div className="h-9 rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground">
                  Escribe tu respuesta…
                </div>
                <p className="text-xs font-medium">¿Lo recomendarías?</p>
                <div className="flex gap-2">
                  {["Sí", "Quizá", "No"].map((option, index) => (
                    <span
                      key={option}
                      className={`flex-1 rounded-lg border px-2 py-1.5 text-center text-xs ${
                        index === 0
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {option}
                    </span>
                  ))}
                </div>
                <div className="mt-1 h-8 rounded-lg bg-primary text-center text-xs leading-8 font-medium text-primary-foreground">
                  Enviar respuesta
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border/60 bg-card/50">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-14 sm:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={`flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs ${
                  index === 0 ? "animate-enter" : index === 1 ? "animate-enter-delay-1" : "animate-enter-delay-2"
                }`}
              >
                <span
                  className={`flex size-10 items-center justify-center rounded-xl ring-1 ${feature.accent}`}
                >
                  <Icon className="size-5" />
                </span>
                <h2 className="font-semibold">{feature.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-foreground sm:flex-row">
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <FileText className="size-3.5 text-primary" />
            FormCraft
          </span>
          <span>Formularios dinámicos, a tu manera.</span>
        </div>
      </footer>
    </main>
  );
}
