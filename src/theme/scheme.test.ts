import { describe, expect, it } from "vitest";
import {
  COLOR_ROLES,
  cssVariableName,
  defaultScheme,
  readableTextOn,
  schemeToCssVariables,
} from "./scheme.ts";

describe("defaultScheme", () => {
  it.each(["light", "dark"] as const)("fills every role in %s mode", (mode) => {
    const scheme = defaultScheme("#4a7c59", mode);
    for (const role of COLOR_ROLES) {
      expect(scheme[role]).toMatch(/^#[0-9a-f]{6}$/i);
    }
    expect(scheme.accent).toBe("#4a7c59");
  });
});

describe("readableTextOn", () => {
  it("uses white on dark colors and black on light colors", () => {
    expect(readableTextOn("#4a7c59")).toBe("#ffffff");
    expect(readableTextOn("#000")).toBe("#ffffff");
    expect(readableTextOn("#ffeb3b")).toBe("#000000");
    expect(readableTextOn("#fff")).toBe("#000000");
  });
});

describe("CSS variables", () => {
  it("converts role names to kebab case", () => {
    expect(cssVariableName("containerHigh")).toBe("--sp-container-high");
    expect(cssVariableName("text")).toBe("--sp-text");
  });

  it("creates one variable per role", () => {
    const variables = schemeToCssVariables(defaultScheme("#4a7c59", "dark"));
    expect(Object.keys(variables)).toHaveLength(COLOR_ROLES.length);
    expect(variables["--sp-on-accent"]).toBe("#ffffff");
  });
});
