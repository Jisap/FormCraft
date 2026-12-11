"use client";

import { useState } from "react";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormRenderer } from "@/features/renderer/form-renderer";
import type { FormSchema } from "@/lib/validations/form-schema";

type PreviewFormDialogProps = {
  schema: FormSchema;
};

/**
 * Abre una vista previa interactiva del formulario usando el renderer real.
 * No guarda respuestas: solo valida y muestra el mensaje de exito.
 */
export function PreviewFormDialog({ schema }: PreviewFormDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <Eye className="size-4" />
          Vista previa
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Vista previa</DialogTitle>
          <DialogDescription>
            Asi veran el formulario quienes lo respondan. Los envios no se guardan.
          </DialogDescription>
        </DialogHeader>
        <div className="pt-2">
          <FormRenderer schema={schema} showAllPages />
        </div>
      </DialogContent>
    </Dialog>
  );
}
