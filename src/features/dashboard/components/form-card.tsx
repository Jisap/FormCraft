"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Inbox, MoreHorizontal, Pencil, Share2, SquarePen, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ShareFormDialog } from "@/components/shared/share-form-dialog";
import { duplicateForm } from "@/features/dashboard/actions";
import { DeleteFormDialog } from "@/features/dashboard/components/delete-form-dialog";
import { RenameFormDialog } from "@/features/dashboard/components/rename-form-dialog";
import { formatDate } from "@/features/dashboard/lib";
import { FORM_STATUS_META } from "@/features/dashboard/status";
import type { FormSummary } from "@/features/dashboard/types";

type FormCardProps = {
  form: FormSummary;
};

export function FormCard({ form }: FormCardProps) {
  const router = useRouter();
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const status = FORM_STATUS_META[form.status];

  async function handleDuplicate() {
    setDuplicating(true);
    const result = await duplicateForm({ id: form.id });

    if (!result.ok) {
      toast.error(result.error);
      setDuplicating(false);
      return;
    }

    toast.success("Formulario duplicado.");
    setDuplicating(false);
    router.refresh();
  }

  return (
    <Card className="card-hover h-full gap-3 hover:ring-primary/30">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <CardTitle className="truncate text-base">
          <Link
            href={`/editor/${form.id}`}
            className="hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {form.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">
          {form.description?.trim() || "Sin descripción."}
        </CardDescription>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Acciones de ${form.title}`}
                disabled={duplicating}
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem asChild>
                <Link href={`/editor/${form.id}`}>
                  <SquarePen className="size-4" />
                  Editar
                </Link>
              </DropdownMenuItem>
              {form.status === "PUBLISHED" ? (
                <DropdownMenuItem onSelect={() => setShareOpen(true)}>
                  <Share2 className="size-4" />
                  Compartir
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem asChild>
                <Link href={`/responses?formId=${encodeURIComponent(form.id)}`}>
                  <Inbox className="size-4" />
                  Ver respuestas
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
                <Pencil className="size-4" />
                Renombrar
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void handleDuplicate()}>
                <Copy className="size-4" />
                Duplicar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setDeleteOpen(true)}
              >
                <Trash2 className="size-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>

      <CardContent className="mt-auto flex flex-col gap-3 pt-1">
        <div className="flex items-center justify-between gap-2">
          <Badge variant={status.variant}>{status.label}</Badge>
          <span className="truncate text-xs text-muted-foreground">
            /{form.slug}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <Link
            href={`/responses?formId=${encodeURIComponent(form.id)}`}
            className="hover:text-foreground hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {form.responseCount} respuesta{form.responseCount === 1 ? "" : "s"}
          </Link>
          <span>{formatDate(form.updatedAt)}</span>
        </div>
      </CardContent>

      <RenameFormDialog
        formId={form.id}
        currentTitle={form.title}
        open={renameOpen}
        onOpenChange={setRenameOpen}
      />
      <DeleteFormDialog
        formId={form.id}
        formTitle={form.title}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
      <ShareFormDialog
        slug={form.slug}
        title={form.title}
        open={shareOpen}
        onOpenChange={setShareOpen}
      />
    </Card>
  );
}
