import { describe, expect, it, vi } from "vitest";

import { getFormVisitStats } from "@/features/analytics/queries";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    formVisit: { count: vi.fn() },
    formResponse: { count: vi.fn() },
  },
}));

describe("analytics queries", () => {
  it("returns visits, responses and conversion", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.formVisit.count).mockResolvedValue(120);
    vi.mocked(prisma.formResponse.count).mockResolvedValue(30);

    const stats = await getFormVisitStats("form_1");

    expect(stats).toEqual({
      formId: "form_1",
      visits: 120,
      responses: 30,
      conversion: 25,
    });
    expect(prisma.formVisit.count).toHaveBeenCalledWith({
      where: { formId: "form_1" },
    });
    expect(prisma.formResponse.count).toHaveBeenCalledWith({
      where: { formId: "form_1" },
    });
  });

  it("returns zero conversion when there are no visits", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.formVisit.count).mockResolvedValue(0);
    vi.mocked(prisma.formResponse.count).mockResolvedValue(0);

    const stats = await getFormVisitStats("form_1");

    expect(stats.conversion).toBe(0);
    expect(stats.visits).toBe(0);
    expect(stats.responses).toBe(0);
  });
});
