import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/responses",
}));

import { DashboardNav } from "@/features/dashboard/components/dashboard-nav";

describe("DashboardNav", () => {
  it("incluye el acceso a respuestas y lo marca como activo", () => {
    render(<DashboardNav />);

    const link = screen.getByRole("link", { name: "Respuestas" });

    expect(link).toHaveAttribute("href", "/responses");
    expect(link).toHaveAttribute("aria-current", "page");
  });
});
