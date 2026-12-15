import { describe, expect, it } from "vitest";
import { configSchema } from "../config/schema.ts";
import {
  COLOR_ROLES,
  cssVariableName,
  resolveScheme,
  schemeToCssVariables,
} from "./scheme.ts";

const theme = configSchema.parse({}).theme;

describe("resolveScheme", () => {
  it.each(["light", "dark"] as const)("fills every role in %s mode", (mode) => {
    const scheme = resolveScheme(theme, mode);
    for (const role of COLOR_ROLES) {
      expect(scheme[role]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe("CSS variables", () => {
  it("converts role names to kebab case", () => {
    expect(cssVariableName("containerHigh")).toBe("--sp-container-high");
    expect(cssVariableName("text")).toBe("--sp-text");
  });

  it("creates one variable per role", () => {
    const variables = schemeToCssVariables(resolveScheme(theme, "dark"));
    expect(Object.keys(variables)).toHaveLength(COLOR_ROLES.length);
    expect(variables["--sp-on-accent"]).toMatch(/^#[0-9a-f]{6}$/);
  });
});
