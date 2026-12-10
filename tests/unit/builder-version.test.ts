import { describe, expect, it } from "vitest";

import { parseSchemaVersion } from "@/features/builder/version";

describe("parseSchemaVersion", () => {
  it("acepta fechas ISO", () => {
    const date = parseSchemaVersion("2026-12-10T15:30:00.123Z");
    expect(date?.toISOString()).toBe("2026-12-10T15:30:00.123Z");
  });

  it("rechaza valores ausentes o no válidos", () => {
    expect(parseSchemaVersion(undefined)).toBeNull();
    expect(parseSchemaVersion("")).toBeNull();
    expect(parseSchemaVersion("   ")).toBeNull();
    expect(parseSchemaVersion("no es una fecha")).toBeNull();
    expect(parseSchemaVersion(123)).toBeNull();
    expect(parseSchemaVersion(null)).toBeNull();
  });
});
