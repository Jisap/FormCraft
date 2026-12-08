import type { Metadata } from "next";
import { Mail, UserRound } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { requireSession } from "@/lib/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "Ajustes",
};

export default async function SettingsPage() {
  const { user } = await requireSession();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ajustes"
        description="Información de tu cuenta en FormCraft."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
          <CardDescription>
            Estos datos provienen de tu cuenta de Better Auth.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary">
              <UserRound className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium">{user.name}</p>
              <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                <Mail className="size-3.5" />
                {user.email}
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid gap-1 text-sm">
            <span className="font-medium">Estado de la cuenta</span>
            <span className="text-muted-foreground">
              {user.emailVerified
                ? "Correo verificado."
                : "Correo pendiente de verificación."}
            </span>
          </div>

          <p className="text-xs text-muted-foreground">
            La edición del perfil y las preferencias llegarán en una fase
            posterior.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
