import {
  argbFromHex,
  DynamicScheme,
  hexFromArgb,
  Hct,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeFruitSalad,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeRainbow,
  SchemeTonalSpot,
  SchemeVibrant,
} from "@material/material-color-utilities";
import type { ThemeVariant } from "../config/schema.ts";
import type { ColorRole, ColorScheme, Mode } from "./scheme.ts";

type SchemeConstructor = new (
  source: Hct,
  isDark: boolean,
  contrast: number,
) => DynamicScheme;

const VARIANTS: Record<ThemeVariant, SchemeConstructor> = {
  "tonal-spot": SchemeTonalSpot,
  vibrant: SchemeVibrant,
  expressive: SchemeExpressive,
  neutral: SchemeNeutral,
  fidelity: SchemeFidelity,
  content: SchemeContent,
  monochrome: SchemeMonochrome,
  rainbow: SchemeRainbow,
  "fruit-salad": SchemeFruitSalad,
};

/** The Material role behind each color role of the app. */
const MATERIAL_ROLES = {
  background: "surface",
  container: "surfaceContainer",
  containerHigh: "surfaceContainerHigh",
  text: "onSurface",
  textMuted: "onSurfaceVariant",
  accent: "primary",
  onAccent: "onPrimary",
  border: "outlineVariant",
} as const satisfies Record<ColorRole, keyof DynamicScheme>;

export interface MaterialOptions {
  variant: ThemeVariant;
  /** From -1 (less contrast) to 1 (more contrast). */
  contrast: number;
}

/**
 * A Material You color scheme generated from a source color, translated to
 * the color roles of the app.
 */
export function materialScheme(
  source: string,
  mode: Mode,
  { variant, contrast }: MaterialOptions,
): ColorScheme {
  const Scheme = VARIANTS[variant];
  const scheme = new Scheme(
    Hct.fromInt(argbFromHex(source)),
    mode === "dark",
    contrast,
  );

  return Object.fromEntries(
    Object.entries(MATERIAL_ROLES).map(([role, materialRole]) => [
      role,
      hexFromArgb(scheme[materialRole]),
    ]),
  ) as ColorScheme;
}
