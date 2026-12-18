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
  const [importedSchema, setImportedSchema] = useState<unknown>(undefined);
  const [importedName, setImportedName] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setImportedSchema(undefined);
      setImportedName(null);
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { title?: unknown };
      setImportedSchema(parsed);
      setImportedName(file.name);
      if (!title.trim() && typeof parsed.title === "string" && parsed.title.trim()) {
        setTitle(parsed.title.trim().slice(0, MAX_FORM_TITLE_LENGTH));
      }
    } catch {
      toast.error("El archivo seleccionado no es un JSON válido.");
      setImportedSchema(undefined);
      setImportedName(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);

    const result = await createForm({
      title,
      templateId,
      importedSchema,
    });

    if (!result.ok) {
      toast.error(result.error);
      setPending(false);
      return;
    }

    toast.success("Formulario creado.");
    setTitle("");
    setTemplateId("blank");
    setImportedSchema(undefined);
    setImportedName(null);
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

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="import-form-json">O importar esquema (.json)</Label>
            <Input
              id="import-form-json"
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              disabled={pending}
            />
            {importedName ? (
              <p className="text-xs text-muted-foreground">
                Esquema cargado: <span className="font-medium">{importedName}</span>
              </p>
            ) : null}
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
