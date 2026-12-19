type NotifyNewResponseInput = {
  to: string;
  formTitle: string;
  slug: string;
};

/**
 * Envía una notificación por email al propietario cuando se registra una nueva
 * respuesta. Usa Resend si `RESEND_API_KEY` está configurado; en desarrollo o
 * sin clave, registra un aviso discreto sin bloquear el envío.
 */
export async function notifyNewResponse({
  to,
  formTitle,
  slug,
}: NotifyNewResponseInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return;
  }

  const from = process.env.EMAIL_FROM ?? "FormCraft <onboarding@resend.dev>";

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: `Nueva respuesta en "${formTitle}"`,
        text: `Has recibido una nueva respuesta en tu formulario "${formTitle}" (/f/${slug}). Entra en tu panel de FormCraft para ver los detalles.`,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    console.error("notifyNewResponse failed", error);
  }
}
