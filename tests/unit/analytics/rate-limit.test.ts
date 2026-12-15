import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

import { rateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  const now = 1_700_000_000_000;

  beforeEach(() => {
    vi.useFakeTimers({ now });
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows requests up to the limit", () => {
    for (let i = 1; i <= 3; i++) {
      const result = rateLimit({ key: "user_1", limit: 3, windowMs: 60_000 });
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(3 - i);
    }
  });

  it("rejects requests beyond the limit within the same window", () => {
    for (let i = 0; i < 3; i++) {
      rateLimit({ key: "user_1", limit: 3, windowMs: 60_000 });
    }
    const result = rateLimit({ key: "user_1", limit: 3, windowMs: 60_000 });
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("tracks keys independently", () => {
    rateLimit({ key: "user_1", limit: 1, windowMs: 60_000 });
    const result = rateLimit({ key: "user_2", limit: 1, windowMs: 60_000 });
    expect(result.allowed).toBe(true);
  });

  it("allows requests again after the window resets", () => {
    rateLimit({ key: "user_1", limit: 1, windowMs: 60_000 });
    expect(rateLimit({ key: "user_1", limit: 1, windowMs: 60_000 }).allowed).toBe(false);

    vi.setSystemTime(now + 60_000);
    const result = rateLimit({ key: "user_1", limit: 1, windowMs: 60_000 });
    expect(result.allowed).toBe(true);
  });
});
