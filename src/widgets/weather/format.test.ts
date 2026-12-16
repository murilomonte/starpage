import { describe, expect, it } from "vitest";
import { formatFetchedAt, formatTemperature } from "./format.ts";

describe("formatTemperature", () => {
  it("rounds to a whole degree", () => {
    expect(formatTemperature(31.4, "en-US")).toBe("31°");
    expect(formatTemperature(88.6, "pt-BR")).toBe("89°");
  });

  it("keeps the sign of negative temperatures", () => {
    expect(formatTemperature(-12.2, "en-US")).toBe("-12°");
  });

  it("never shows a negative zero", () => {
    expect(formatTemperature(-0.3, "en-US")).toBe("0°");
  });
});

describe("formatFetchedAt", () => {
  const now = new Date(2026, 11, 16, 18, 0).getTime();

  it("shows only the time for weather fetched today", () => {
    const fetchedAt = new Date(2026, 11, 16, 14, 30).getTime();
    expect(formatFetchedAt(fetchedAt, now, "en-US")).toBe("2:30 PM");
    expect(formatFetchedAt(fetchedAt, now, "pt-BR")).toBe("14:30");
  });

  it("adds the date for weather fetched on another day", () => {
    const fetchedAt = new Date(2026, 11, 15, 14, 30).getTime();
    expect(formatFetchedAt(fetchedAt, now, "en-US")).toBe("Dec 15, 2:30 PM");
  });
});
