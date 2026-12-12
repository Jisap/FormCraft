import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function PublicFormNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-muted/30 px-6 text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        404
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">
        Formulario no disponible
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        El enlace no existe o el formulario ya no está publicado. Si crees que es
        un error, pide al autor un enlace actualizado.
      </p>
      <Button asChild variant="outline" size="sm">
        <Link href="/">Ir a FormCraft</Link>
      </Button>
    </main>
  );
}
