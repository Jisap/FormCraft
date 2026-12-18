"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBuilderStore } from "@/stores/builder-store-provider";

export function PagesBar() {
  const pages = useBuilderStore((state) => state.schema.pages);
  const activePageId = useBuilderStore((state) => state.activePageId);
  const selectPage = useBuilderStore((state) => state.selectPage);
  const addPage = useBuilderStore((state) => state.addPage);
  const movePage = useBuilderStore((state) => state.movePage);
  const removePage = useBuilderStore((state) => state.removePage);

  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const activeIndex = pages.findIndex((page) => page.id === activePageId);
  const activePage = pages[activeIndex] ?? pages[0];

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border bg-card px-3 py-2 shadow-xs">
      <span className="mr-1 hidden text-xs font-medium uppercase tracking-wide text-muted-foreground sm:inline">
        Páginas
      </span>
      {pages.map((page, index) => {
        const active = page.id === activePage?.id;

        return (
          <button
            key={page.id}
            type="button"
            onClick={() => selectPage(page.id)}
            aria-current={active ? "page" : undefined}
            className={`max-w-48 shrink-0 truncate rounded-md px-3 py-1.5 text-sm transition-colors ${
              active
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            {index + 1}. {page.title}
          </button>
        );
      })}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => addPage()}
        className="shrink-0"
      >
        <Plus className="size-4" />
        Página
      </Button>

      {activePage ? (
        <div className="ml-auto shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Acciones de la página ${activePage.title}`}
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
                <Pencil className="size-4" />
                Renombrar
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={activeIndex <= 0}
                onSelect={() => movePage(activePage.id, "up")}
              >
                <ArrowLeft className="size-4" />
                Mover a la izquierda
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={activeIndex >= pages.length - 1}
                onSelect={() => movePage(activePage.id, "down")}
              >
                <ArrowRight className="size-4" />
                Mover a la derecha
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={pages.length <= 1}
                onSelect={() => setDeleteOpen(true)}
              >
                <Trash2 className="size-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <RenamePageDialog
            key={activePage.id}
            pageId={activePage.id}
            currentTitle={activePage.title}
            open={renameOpen}
            onOpenChange={setRenameOpen}
          />

          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar «{activePage.title}»?</AlertDialogTitle>
                <AlertDialogDescription>
                  Se eliminarán también los campos de esta página. Puedes
                  deshacerlo con Ctrl+Z mientras sigas en el editor.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => removePage(activePage.id)}
                >
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ) : null}
    </div>
  );
}

type RenamePageDialogProps = {
  pageId: string;
  currentTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function RenamePageDialog({
  pageId,
  currentTitle,
  open,
  onOpenChange,
}: RenamePageDialogProps) {
  const renamePage = useBuilderStore((state) => state.renamePage);
  const [title, setTitle] = useState(currentTitle);

  function handleOpenChange(next: boolean) {
    if (next) {
      setTitle(currentTitle);
    }
    onOpenChange(next);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    renamePage(pageId, title);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Renombrar página</DialogTitle>
            <DialogDescription>
              El nombre solo se usa en el editor y en la navegación del formulario.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="rename-page-title">Nombre</Label>
            <Input
              id="rename-page-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              autoFocus
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={title.trim().length === 0}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
