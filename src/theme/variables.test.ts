import { describe, expect, it } from "vitest";
import { configSchema } from "../config/schema.ts";
import { schemeToCssVariables, resolveScheme } from "./scheme.ts";
import { themeVariables } from "./variables.ts";

const theme = configSchema.parse({}).theme;

function withBlur(elements: boolean, wallpaper: boolean) {
  return {
    ...theme,
    blur: {
      elements: { enabled: elements, intensity: 12 },
      wallpaper: { enabled: wallpaper, intensity: 20 },
    },
  };
}

describe("themeVariables", () => {
  it("includes the color scheme of the mode", () => {
    expect(themeVariables(theme, "dark", {})).toMatchObject(
      schemeToCssVariables(resolveScheme(theme, "dark")),
    );
  });

  it("sets the font with a fallback", () => {
    expect(
      themeVariables({ ...theme, font: "Inter" }, "dark", {})["--sp-font"],
    ).toBe("Inter, system-ui, sans-serif");
  });

  it("turns blur off with zero radius and no wallpaper zoom", () => {
    expect(themeVariables(withBlur(false, false), "dark", {})).toMatchObject({
      "--sp-blur-elements": "0px",
      "--sp-blur-wallpaper": "0px",
      "--sp-wallpaper-scale": "1",
    });
  });

  it("zooms a blurred wallpaper to hide its soft edges", () => {
    expect(themeVariables(withBlur(true, true), "dark", {})).toMatchObject({
      "--sp-blur-elements": "12px",
      "--sp-blur-wallpaper": "20px",
      "--sp-wallpaper-scale": "1.1",
    });
  });
});
