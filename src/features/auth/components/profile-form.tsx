"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type ProfileFormProps = {
  initialName: string;
  email: string;
};

export function ProfileForm({ initialName, email }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [isSaving, setIsSaving] = useState(false);

  const trimmed = name.trim();
  const hasChanges = trimmed.length >= 2 && trimmed !== initialName;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasChanges || isSaving) return;

    setIsSaving(true);
    try {
      const result = await authClient.updateUser({ name: trimmed });
      if (result?.error) {
        toast.error(result.error.message ?? "No se pudo actualizar el perfil.");
        return;
      }
      toast.success("Perfil actualizado.");
      router.refresh();
    } catch {
      toast.error("Error de red al actualizar el perfil.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="profile-name">Nombre</Label>
        <Input
          id="profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={80}
          required
          disabled={isSaving}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="profile-email">Correo electrónico</Label>
        <Input id="profile-email" value={email} disabled readOnly />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={!hasChanges || isSaving}>
          {isSaving ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
