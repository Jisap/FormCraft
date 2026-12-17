import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ShareFormDialog } from "@/components/shared/share-form-dialog";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,fake"),
    toString: vi.fn().mockResolvedValue("<svg></svg>"),
  },
}));

describe("ShareFormDialog", () => {
  it("muestra el enlace público y permite cambiar a Embeber y QR", async () => {
    const user = userEvent.setup();

    render(
      <ShareFormDialog
        open={true}
        onOpenChange={vi.fn()}
        slug="mi-formulario"
        title="Mi Formulario"
      />,
    );

    const linkInput = screen.getByLabelText("Enlace público") as HTMLInputElement;
    expect(linkInput.value).toContain("/f/mi-formulario");

    await user.click(screen.getByRole("tab", { name: /Embeber/i }));
    const iframeTextarea = screen.getByLabelText("Código iframe") as HTMLTextAreaElement;
    expect(iframeTextarea.value).toContain("<iframe");
    expect(iframeTextarea.value).toContain("/f/mi-formulario");

    await user.click(screen.getByRole("tab", { name: /Código QR/i }));
    expect(
      await screen.findByAltText("Código QR para Mi Formulario"),
    ).toBeInTheDocument();
  });
});
