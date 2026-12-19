import { prisma } from "@/lib/prisma";

export type WebhookPayload = {
  event: "form.response.created";
  formId: string;
  slug: string;
  formVersionId: string;
  submittedAt: string;
  answers: Record<string, unknown>;
};

export async function dispatchFormWebhook(
  formId: string,
  webhookUrl: string,
  payload: WebhookPayload,
): Promise<void> {
  let lastStatus: number | null = null;
  let lastError: string | null = null;

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    lastStatus = response.status;
    if (!response.ok) {
      lastError = `HTTP ${response.status} ${response.statusText}`.trim();
    }
  } catch (error) {
    lastError =
      error instanceof Error ? error.message.slice(0, 240) : "Error de red";
  }

  try {
    await prisma.form.update({
      where: { id: formId },
      data: {
        webhookLastStatus: lastStatus,
        webhookLastError: lastError,
        webhookLastSentAt: new Date(),
      },
    });
  } catch (dbError) {
    console.error("Failed to record webhook status", dbError);
  }
}
