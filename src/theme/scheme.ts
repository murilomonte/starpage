import type { Config } from "../config/schema.ts";
import { materialScheme } from "./material.ts";

/** Color roles shared by every color source. Components use only these. */
export const COLOR_ROLES = [
  "background",
  "container",
  "containerHigh",
  "text",
  "textMuted",
  "accent",
  "onAccent",
  "border",
] as const;

export type ColorRole = (typeof COLOR_ROLES)[number];

export type ColorScheme = Record<ColorRole, string>;

export type Mode = "light" | "dark";

/**
 * The color scheme for the theme in the config. With `source: wallpaper`,
 * it is generated from `wallpaperSource`, the source color of the selected
 * wallpaper; without one, from the accent color, like `source: default`.
 */
export function resolveScheme(
  theme: Config["theme"],
  mode: Mode,
  wallpaperSource?: string,
): ColorScheme {
  const { source, accent, variant, contrast } = theme.colors;
  const color =
    source === "wallpaper" && wallpaperSource !== undefined
      ? wallpaperSource
      : accent;
  return materialScheme(color, mode, { variant, contrast });
}

/** CSS custom properties for a scheme, e.g. `--sp-container-high`. */
export function schemeToCssVariables(
  scheme: ColorScheme,
): Record<string, string> {
  return Object.fromEntries(
    COLOR_ROLES.map((role) => [cssVariableName(role), scheme[role]]),
  );
}

export function cssVariableName(role: ColorRole): string {
  return `--sp-${role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}
