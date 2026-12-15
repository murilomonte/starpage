import {
  argbFromHex,
  Hct,
  hexFromArgb,
  SchemeTonalSpot,
} from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import { THEME_VARIANTS } from "../config/schema.ts";
import { materialScheme } from "./material.ts";
import { COLOR_ROLES } from "./scheme.ts";

const options = { variant: "tonal-spot", contrast: 0 } as const;

function luminance(hex: string): number {
  return parseInt(hex.slice(1, 3), 16);
}

describe("materialScheme", () => {
  it.each(THEME_VARIANTS)("fills every role with the %s variant", (variant) => {
    const scheme = materialScheme("#4a7c59", "dark", { variant, contrast: 0 });
    for (const role of COLOR_ROLES) {
      expect(scheme[role]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("uses the Material roles for the app roles", () => {
    const material = new SchemeTonalSpot(
      Hct.fromInt(argbFromHex("#4a7c59")),
      false,
      0,
    );
    expect(materialScheme("#4a7c59", "light", options)).toEqual({
      background: hexFromArgb(material.surface),
      container: hexFromArgb(material.surfaceContainer),
      containerHigh: hexFromArgb(material.surfaceContainerHigh),
      text: hexFromArgb(material.onSurface),
      textMuted: hexFromArgb(material.onSurfaceVariant),
      accent: hexFromArgb(material.primary),
      onAccent: hexFromArgb(material.onPrimary),
      border: hexFromArgb(material.outlineVariant),
    });
  });

  it("uses dark surfaces and light text in dark mode", () => {
    const scheme = materialScheme("#4a7c59", "dark", options);
    expect(luminance(scheme.background)).toBeLessThan(0x40);
    expect(luminance(scheme.text)).toBeGreaterThan(0xc0);
  });

  it("accepts three-digit hex colors", () => {
    expect(materialScheme("#48c", "dark", options)).toEqual(
      materialScheme("#4488cc", "dark", options),
    );
  });

  it("pulls text further from the background with more contrast", () => {
    const low = materialScheme("#4a7c59", "light", {
      ...options,
      contrast: -1,
    });
    const high = materialScheme("#4a7c59", "light", {
      ...options,
      contrast: 1,
    });
    expect(luminance(high.textMuted)).toBeLessThan(luminance(low.textMuted));
  });
});
