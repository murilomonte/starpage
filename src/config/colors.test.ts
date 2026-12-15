import { describe, expect, it } from "vitest";
import { parseColorsText } from "./colors.ts";

const scheme = `
  background: "#f8faf5"
  container: "#ffffff"
  containerHigh: "#eef2ea"
  text: "#1a1c19"
  textMuted: "#5c6359"
  accent: "#4a7c59"
  onAccent: "#fff"
  border: "#c2c8bd"`;

describe("parseColorsText", () => {
  it("accepts every role in both modes", () => {
    const result = parseColorsText(`light:${scheme}\ndark:${scheme}\n`);
    expect(result).toMatchObject({
      success: true,
      value: { light: { accent: "#4a7c59" }, dark: { onAccent: "#fff" } },
    });
  });

  it("requires both modes", () => {
    const result = parseColorsText(`light:${scheme}\n`);
    expect(result).toMatchObject({
      success: false,
      errors: [{ path: "dark" }],
    });
  });

  it("reports a missing role with its path", () => {
    const light = scheme.replace(/\n\s+border:.*/, "");
    const result = parseColorsText(`light:${light}\ndark:${scheme}\n`);
    expect(result).toMatchObject({
      success: false,
      errors: [{ path: "light.border", line: 2 }],
    });
  });

  it("reports an invalid color with its line", () => {
    const dark = scheme.replace('"#4a7c59"', "green");
    const result = parseColorsText(`light:${scheme}\ndark:${dark}\n`);
    expect(result).toMatchObject({
      success: false,
      errors: [{ path: "dark.accent", line: 16 }],
    });
  });

  it("rejects unknown roles", () => {
    const result = parseColorsText(
      `light:${scheme}\n  shadow: "#000"\ndark:${scheme}\n`,
    );
    expect(result).toMatchObject({
      success: false,
      errors: [{ path: "light" }],
    });
  });
});

describe("example colors", () => {
  it("is valid", async () => {
    const { default: text } = await import("../../public/colors.yaml?raw");
    expect(parseColorsText(text)).toMatchObject({ success: true });
  });
});
