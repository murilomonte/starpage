import { describe, expect, it } from "vitest";
import { configSchema } from "../config/schema.ts";
import { materialScheme } from "./material.ts";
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

describe("resolveScheme sources", () => {
  const wallpaperSource = "#e53935";

  function themeWith(source: "default" | "wallpaper" | "user") {
    return { ...theme, colors: { ...theme.colors, source } };
  }

  it("uses the wallpaper source color with source: wallpaper", () => {
    expect(
      resolveScheme(themeWith("wallpaper"), "dark", {
        wallpaper: wallpaperSource,
      }),
    ).toEqual(materialScheme(wallpaperSource, "dark", theme.colors));
  });

  it("falls back to the accent color without a wallpaper", () => {
    expect(resolveScheme(themeWith("wallpaper"), "dark")).toEqual(
      resolveScheme(themeWith("default"), "dark"),
    );
  });

  it("uses the scheme from colors.yaml with source: user", () => {
    const user = {
      light: materialScheme("#1e88e5", "light", theme.colors),
      dark: materialScheme("#1e88e5", "dark", theme.colors),
    };
    expect(resolveScheme(themeWith("user"), "light", { user })).toBe(
      user.light,
    );
    expect(resolveScheme(themeWith("user"), "dark", { user })).toBe(user.dark);
  });

  it("falls back to the accent color without colors.yaml", () => {
    expect(resolveScheme(themeWith("user"), "dark")).toEqual(
      resolveScheme(themeWith("default"), "dark"),
    );
  });

  it("ignores the wallpaper with source: default", () => {
    expect(
      resolveScheme(themeWith("default"), "dark", {
        wallpaper: wallpaperSource,
      }),
    ).toEqual(materialScheme(theme.colors.accent, "dark", theme.colors));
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
