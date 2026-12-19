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
import { Textarea } from "@/components/ui/textarea";
import { updateFormDetails } from "@/features/dashboard/actions";
import {
  MAX_FORM_DESCRIPTION_LENGTH,
  MAX_FORM_TITLE_LENGTH,
} from "@/features/dashboard/lib";
import { useBuilderStore } from "@/stores/builder-store-provider";

type EditFormDetailsDialogProps = {
  formId: string;
  currentTitle: string;
  currentDescription: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Recibe el nuevo `updatedAt` para que el autosave no choque después. */
  onSaved?: (version: string) => void;
};

export function EditFormDetailsDialog({
  formId,
  currentTitle,
  currentDescription,
  open,
  onOpenChange,
  onSaved,
}: EditFormDetailsDialogProps) {
  const router = useRouter();
  const applyFormDetails = useBuilderStore((state) => state.applyFormDetails);
  const schema = useBuilderStore((state) => state.schema);
  const [title, setTitle] = useState(currentTitle);
  const [description, setDescription] = useState(currentDescription ?? "");
  const [successMessage, setSuccessMessage] = useState(
    schema.settings.successMessage ?? "",
  );
  const [redirectUrl, setRedirectUrl] = useState(
    schema.settings.redirectUrl ?? "",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    if (pending) {
      return;
    }

    if (next) {
      setTitle(currentTitle);
      setDescription(currentDescription ?? "");
      setSuccessMessage(schema.settings.successMessage ?? "");
      setRedirectUrl(schema.settings.redirectUrl ?? "");
      setError(null);
    }

    onOpenChange(next);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const result = await updateFormDetails({
      id: formId,
      title,
      description,
    });

    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }

    // Mantiene el esquema en memoria alineado con lo recién guardado para que
    // el próximo autosave no reescriba el título/descripción antiguos.
    applyFormDetails(title.trim(), description.trim() || null, {
      successMessage: successMessage.trim() || "Respuesta recibida",
      redirectUrl: redirectUrl.trim() || undefined,
    });
    onSaved?.(result.data.version);

    toast.success("Datos del formulario actualizados.");
    setPending(false);
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Datos del formulario</DialogTitle>
            <DialogDescription>
              Cambia el título y la descripción visibles. La URL pública no cambia.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-form-title">Título</Label>
            <Input
              id="edit-form-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={MAX_FORM_TITLE_LENGTH}
              autoFocus
              required
              disabled={pending}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-form-description">Descripción (opcional)</Label>
            <Textarea
              id="edit-form-description"
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={MAX_FORM_DESCRIPTION_LENGTH}
              rows={3}
              disabled={pending}
            />
            <p className="text-xs text-muted-foreground">
              {description.length}/{MAX_FORM_DESCRIPTION_LENGTH} caracteres
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-form-success">Mensaje tras enviar</Label>
            <Input
              id="edit-form-success"
              value={successMessage}
              onChange={(event) => setSuccessMessage(event.target.value)}
              placeholder="Respuesta recibida"
              disabled={pending}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-form-redirect">
              URL de redirección (opcional)
            </Label>
            <Input
              id="edit-form-redirect"
              type="url"
              value={redirectUrl}
              onChange={(event) => setRedirectUrl(event.target.value)}
              placeholder="https://tu-web.com/gracias"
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
