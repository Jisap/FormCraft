"use client";

import { useState } from "react";
import { Webhook } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { updateFormWebhook } from "@/features/builder/webhook-actions";

type WebhookDialogProps = {
  formId: string;
  initialUrl?: string | null;
  initialEnabled?: boolean;
  lastStatus?: number | null;
  lastError?: string | null;
};

export function WebhookDialog({
  formId,
  initialUrl = "",
  initialEnabled = false,
  lastStatus,
  lastError,
}: WebhookDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(initialUrl ?? "");
  const [enabled, setEnabled] = useState(initialEnabled);
  const [saving, setSaving] = useState(false);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const result = await updateFormWebhook({
      formId,
      webhookUrl: url,
      webhookEnabled: enabled,
    });
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Configuración de webhook guardada.");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <Webhook className="size-4" />
          Webhook
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Webhook</DialogTitle>
            <DialogDescription>
              Envía un POST con el JSON de cada nueva respuesta a tu servidor,
              Zapier, Make o n8n.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="grid gap-0.5">
              <Label htmlFor="webhook-enabled">Activar webhook</Label>
              <span className="text-xs text-muted-foreground">
                Se ejecutará automáticamente al recibir respuestas.
              </span>
            </div>
            <Switch
              id="webhook-enabled"
              checked={enabled}
              onCheckedChange={setEnabled}
              disabled={saving}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="webhook-url">URL de destino</Label>
            <Input
              id="webhook-url"
              type="url"
              placeholder="https://tu-servidor.com/webhook"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={saving}
            />
          </div>

          {lastStatus || lastError ? (
            <div className="rounded-md border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              Último envío:{" "}
              {lastError ? (
                <span className="text-destructive">Error: {lastError}</span>
              ) : (
                <span>HTTP {lastStatus}</span>
              )}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
