"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Globe, Loader2, Share2 } from "lucide-react";

import { ShareFormDialog } from "@/components/shared/share-form-dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FormStatus } from "@/generated/prisma/enums";

type PublicationControlsProps = {
  status: FormStatus;
  slug: string;
  publishedVersion: number | null;
  pending: boolean;
  onPublish: () => void;
  onUnpublish: () => void;
};

/**
 * Botones de publicar/despublicar con confirmación. El estado real lo decide
 * el servidor: aquí solo se pide confirmación y se delega en el builder.
 */
export function PublicationControls({
  status,
  slug,
  publishedVersion,
  pending,
  onPublish,
  onUnpublish,
}: PublicationControlsProps) {
  const [intent, setIntent] = useState<"publish" | "unpublish" | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const published = status === "PUBLISHED";
  const publicPath = `/f/${slug}`;

  function handleConfirm() {
    const action = intent === "unpublish" ? onUnpublish : onPublish;
    setIntent(null);
    action();
  }

  return (
    <div className="flex items-center gap-1.5">
      {published ? (
        <>
          <Button size="sm" variant="outline" asChild>
            <Link href={publicPath} target="_blank" rel="noreferrer">
              <ExternalLink className="size-4" />
              Ver público
              {publishedVersion ? (
                <Badge variant="outline">v{publishedVersion}</Badge>
              ) : null}
            </Link>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShareOpen(true)}
          >
            <Share2 className="size-4" />
            Compartir
          </Button>
          <ShareFormDialog
            open={shareOpen}
            onOpenChange={setShareOpen}
            slug={slug}
            title="Formulario publicado"
          />
        </>
      ) : null}

      <AlertDialog
        open={intent !== null}
        onOpenChange={(open) => {
          if (!open) setIntent(null);
        }}
      >
        <AlertDialogTrigger asChild>
          <Button
            size="sm"
            variant={published ? "outline" : "default"}
            disabled={pending}
            onClick={() => setIntent(published ? "unpublish" : "publish")}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Globe className="size-4" />
            )}
            {published ? "Despublicar" : "Publicar"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {intent === "unpublish"
                ? "¿Despublicar el formulario?"
                : "¿Publicar el formulario?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {intent === "unpublish" ? (
                <>
                  El enlace <code>{publicPath}</code> dejará de estar disponible.
                  Las versiones publicadas y las respuestas recibidas se
                  conservan.
                </>
              ) : (
                <>
                  Se creará una versión inmutable con el borrador actual y el
                  formulario quedará visible en <code>{publicPath}</code>.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={pending} onClick={handleConfirm}>
              {intent === "unpublish" ? "Despublicar" : "Publicar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
