import { describe, expect, it, vi } from "vitest";

import { isDuplicateVisit, trackVisit, visitCookieName } from "./lib";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    formVisit: {
      create: vi.fn(),
    },
  },
}));

describe("analytics lib", () => {
  it("visitCookieName builds a stable cookie name per form", () => {
    expect(visitCookieName("form_1")).toBe("fc_visit:form_1");
    expect(visitCookieName("form_2")).toBe("fc_visit:form_2");
    expect(visitCookieName("form_1")).toBe(visitCookieName("form_1"));
  });

  it("isDuplicateVisit returns true when a visit cookie exists", () => {
    const store = { get: () => ({ value: "1" }) };
    expect(isDuplicateVisit(store, "form_1")).toBe(true);
  });

  it("isDuplicateVisit returns false when no visit cookie exists", () => {
    const store = { get: () => undefined };
    expect(isDuplicateVisit(store, "form_1")).toBe(false);
  });

  const baseVisit = {
    id: "visit_1",
    formId: "form_1",
    formVersionId: "version_1",
    metadata: { referrer: "https://example.com" },
    visitedAt: new Date("2026-12-15T00:00:00Z"),
  };

  it("trackVisit creates a FormVisit and returns its id", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.formVisit.create).mockResolvedValue(baseVisit);

    const result = await trackVisit({
      formId: "form_1",
      formVersionId: "version_1",
      metadata: { referrer: "https://example.com" },
    });

    expect(result).toEqual({ id: "visit_1" });
    expect(prisma.formVisit.create).toHaveBeenCalledWith({
      data: {
        formId: "form_1",
        formVersionId: "version_1",
        metadata: { referrer: "https://example.com" },
      },
      select: { id: true },
    });
  });

  it("trackVisit stores null metadata and null formVersionId when omitted", async () => {
    const { prisma } = await import("@/lib/prisma");
    vi.mocked(prisma.formVisit.create).mockResolvedValue({
      ...baseVisit,
      id: "visit_2",
      formVersionId: null,
      metadata: null,
    });

    await trackVisit({ formId: "form_1" });

    expect(prisma.formVisit.create).toHaveBeenCalledWith({
      data: {
        formId: "form_1",
        formVersionId: null,
        metadata: null,
      },
      select: { id: true },
    });
  });
});
