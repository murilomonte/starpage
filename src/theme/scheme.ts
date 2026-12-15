import type { UserColors } from "../config/colors.ts";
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

/** Colors that come from outside config.yaml. */
export interface ColorSources {
  /** Source color of the selected wallpaper. */
  wallpaper?: string;
  /** The scheme from colors.yaml. */
  user?: UserColors;
}

/**
 * The color scheme for the theme in the config. `source: wallpaper` and
 * `source: user` use the matching entry of `sources`; when it is missing,
 * the scheme is generated from the accent color, like `source: default`.
 */
export function resolveScheme(
  theme: Config["theme"],
  mode: Mode,
  sources: ColorSources = {},
): ColorScheme {
  const { source, accent, variant, contrast } = theme.colors;
  if (source === "user" && sources.user) return sources.user[mode];

  const color =
    source === "wallpaper" && sources.wallpaper !== undefined
      ? sources.wallpaper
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
