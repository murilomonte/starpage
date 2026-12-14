import type { Config } from "../config/schema.ts";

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

type NeutralRole = Exclude<ColorRole, "accent" | "onAccent">;

const DEFAULT_NEUTRALS: Record<Mode, Record<NeutralRole, string>> = {
  light: {
    background: "#f4f4f5",
    container: "#ffffff",
    containerHigh: "#ececef",
    text: "#1b1b1f",
    textMuted: "#5d5e66",
    border: "#d4d4d8",
  },
  dark: {
    background: "#121214",
    container: "#1c1c1f",
    containerHigh: "#2a2a2e",
    text: "#e6e6e9",
    textMuted: "#a1a1aa",
    border: "#3f3f46",
  },
};

/**
 * The built-in color scheme: neutral surfaces with the accent color from the
 * config. Until the other color sources exist, it is used for all of them.
 */
export function defaultScheme(accent: string, mode: Mode): ColorScheme {
  return {
    ...DEFAULT_NEUTRALS[mode],
    accent,
    onAccent: readableTextOn(accent),
  };
}

/** Resolves the color scheme for the theme in the config. */
export function resolveScheme(theme: Config["theme"], mode: Mode): ColorScheme {
  return defaultScheme(theme.colors.accent, mode);
}

/** Black or white, whichever reads better on the given hex color. */
export function readableTextOn(hex: string): string {
  return relativeLuminance(hex) > 0.179 ? "#000000" : "#ffffff";
}

function relativeLuminance(hex: string): number {
  const digits = hex.slice(1);
  const full =
    digits.length === 3
      ? [...digits].map((digit) => digit + digit).join("")
      : digits;
  const [r = 0, g = 0, b = 0] = [0, 2, 4].map((start) => {
    const channel = parseInt(full.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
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
