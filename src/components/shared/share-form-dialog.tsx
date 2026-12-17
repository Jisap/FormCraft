"use client";

import { useState } from "react";
import { Check, Code2, Copy, ExternalLink, Link2, QrCode } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ShareTab = "link" | "embed" | "qr";

type ShareFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
  title: string;
};

export function ShareFormDialog({
  open,
  onOpenChange,
  slug,
  title,
}: ShareFormDialogProps) {
  const [tab, setTab] = useState<ShareTab>("link");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [embedWidth, setEmbedWidth] = useState("100%");
  const [embedHeight, setEmbedHeight] = useState("640px");

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/f/${slug}`
      : `/f/${slug}`;

  const iframeCode = `<iframe src="${publicUrl}" title="${title.replace(/"/g, "&quot;")}" width="${embedWidth || "100%"}" height="${embedHeight || "640px"}" style="border:0;border-radius:8px;" loading="lazy"></iframe>`;

  async function handleCopyEmbed() {
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopiedEmbed(true);
      toast.success("Código iframe copiado al portapapeles.");
      setTimeout(() => setCopiedEmbed(false), 2000);
    } catch {
      toast.error("No se pudo copiar el código.");
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopiedLink(true);
      toast.success("Enlace copiado al portapapeles.");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("No se pudo copiar el enlace.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Compartir y embeber</DialogTitle>
          <DialogDescription>
            Distribuye <span className="font-medium text-foreground">{title}</span>{" "}
            mediante enlace directo, código embebido o QR.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-1.5 border-b pb-3" role="tablist">
          <Button
            type="button"
            size="sm"
            variant={tab === "link" ? "default" : "ghost"}
            role="tab"
            aria-selected={tab === "link"}
            onClick={() => setTab("link")}
          >
            <Link2 className="size-4" />
            Enlace
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === "embed" ? "default" : "ghost"}
            role="tab"
            aria-selected={tab === "embed"}
            onClick={() => setTab("embed")}
          >
            <Code2 className="size-4" />
            Embeber
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === "qr" ? "default" : "ghost"}
            role="tab"
            aria-selected={tab === "qr"}
            onClick={() => setTab("qr")}
          >
            <QrCode className="size-4" />
            Código QR
          </Button>
        </div>

        <div className="min-h-32 py-1">
          {tab === "link" ? (
            <div className="flex flex-col gap-3 text-sm">
              <p className="text-muted-foreground">
                Comparte este enlace directo para que cualquier persona pueda
                responder el formulario:
              </p>
              <div className="flex items-center gap-2">
                <Input value={publicUrl} readOnly aria-label="Enlace público" />
                <Button type="button" size="sm" onClick={handleCopyLink}>
                  {copiedLink ? (
                    <Check className="size-4" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                  {copiedLink ? "Copiado" : "Copiar"}
                </Button>
              </div>
              <div>
                <Button type="button" variant="outline" size="sm" asChild>
                  <a href={`/f/${slug}`} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" />
                    Abrir en nueva pestaña
                  </a>
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "embed" ? (
            <div className="flex flex-col gap-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="embed-width">Ancho</Label>
                  <Input
                    id="embed-width"
                    value={embedWidth}
                    onChange={(e) => setEmbedWidth(e.target.value)}
                    placeholder="100%"
                  />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="embed-height">Alto</Label>
                  <Input
                    id="embed-height"
                    value={embedHeight}
                    onChange={(e) => setEmbedHeight(e.target.value)}
                    placeholder="640px"
                  />
                </div>
              </div>
              <Textarea
                value={iframeCode}
                readOnly
                rows={3}
                aria-label="Código iframe"
                className="font-mono text-xs"
              />
              <div className="flex justify-end">
                <Button type="button" size="sm" onClick={handleCopyEmbed}>
                  {copiedEmbed ? (
                    <Check className="size-4" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                  {copiedEmbed ? "Copiado" : "Copiar código"}
                </Button>
              </div>
            </div>
          ) : null}

          {tab === "qr" ? (
            <p className="text-sm text-muted-foreground">
              Generador de código QR disponible en los siguientes pasos.
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
