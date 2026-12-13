import Link from "next/link";
import { Inbox } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ResponseNotFound() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
        <Inbox className="size-10 text-muted-foreground" />
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-medium">Respuesta no encontrada</h2>
          <p className="text-sm text-muted-foreground">
            No existe o pertenece a otro usuario.
          </p>
        </div>
        <Button asChild>
          <Link href="/responses">Ver todas las respuestas</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
