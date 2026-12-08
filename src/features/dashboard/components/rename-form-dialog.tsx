"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { renameForm } from "@/features/dashboard/actions";
import { MAX_FORM_TITLE_LENGTH } from "@/features/dashboard/lib";

type RenameFormDialogProps = {
  formId: string;
  currentTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RenameFormDialog({
  formId,
  currentTitle,
  open,
  onOpenChange,
}: RenameFormDialogProps) {
  const router = useRouter();
  const [title, setTitle] = useState(currentTitle);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    if (pending) {
      return;
    }

    if (next) {
      setTitle(currentTitle);
      setError(null);
    }

    onOpenChange(next);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const result = await renameForm({ id: formId, title });

    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }

    toast.success("Formulario renombrado.");
    setPending(false);
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Renombrar formulario</DialogTitle>
            <DialogDescription>
              Cambia el título visible. La URL pública no cambia.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="rename-form-title">Título</Label>
            <Input
              id="rename-form-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={MAX_FORM_TITLE_LENGTH}
              autoFocus
              required
              disabled={pending}
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending || title.trim().length === 0}>
              {pending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
