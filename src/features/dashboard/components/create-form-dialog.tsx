"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createForm } from "@/features/dashboard/actions";
import { MAX_FORM_TITLE_LENGTH } from "@/features/dashboard/lib";
import {
  FORM_TEMPLATES,
  type FormTemplateId,
} from "@/features/dashboard/templates";

export function CreateFormDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState<FormTemplateId>("blank");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);

    const result = await createForm({ title, templateId });

    if (!result.ok) {
      toast.error(result.error);
      setPending(false);
      return;
    }

    toast.success("Formulario creado.");
    setTitle("");
    setTemplateId("blank");
    setOpen(false);
    setPending(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" />
          Nuevo formulario
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Nuevo formulario</DialogTitle>
            <DialogDescription>
              Ponle un título. Podrás cambiarlo cuando quieras.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="new-form-title">Título</Label>
            <Input
              id="new-form-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Encuesta de satisfacción"
              maxLength={MAX_FORM_TITLE_LENGTH}
              autoFocus
              required
              disabled={pending}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Plantilla inicial</Label>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Plantilla inicial">
              {FORM_TEMPLATES.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={pending}
                    onClick={() => setTemplateId(tpl.id)}
                    className={`flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left text-xs transition-colors ${
                      selected
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <span className="font-medium text-foreground">{tpl.name}</span>
                    <span className="line-clamp-2 text-muted-foreground">
                      {tpl.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending || title.trim().length === 0}>
              {pending ? "Creando…" : "Crear"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
