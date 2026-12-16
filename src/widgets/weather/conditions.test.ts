import { describe, expect, it } from "vitest";
import { weatherCondition } from "./conditions.ts";

describe("weatherCondition", () => {
  it("uses the sun by day and the moon by night for clear skies", () => {
    expect(weatherCondition(0, true)).toEqual({
      description: "Clear",
      icon: "sun",
    });
    expect(weatherCondition(0, false).icon).toBe("moon");
    expect(weatherCondition(2, false).icon).toBe("cloud-moon");
  });

  it("keeps the same icon by day and night for other conditions", () => {
    expect(weatherCondition(63, true)).toEqual({
      description: "Rain",
      icon: "cloud-rain",
    });
    expect(weatherCondition(63, false).icon).toBe("cloud-rain");
    expect(weatherCondition(95, true).icon).toBe("cloud-lightning");
  });

  it("falls back to a generic condition for unknown codes", () => {
    expect(weatherCondition(42, true)).toEqual({
      description: "Unknown",
      icon: "cloud",
    });
  });
});
