import type { Config } from "../config/schema.ts";
import {
  resolveScheme,
  schemeToCssVariables,
  type ColorSources,
  type Mode,
} from "./scheme.ts";

/** CSS custom properties of the theme on `:root`, by name. */
export type ThemeVariables = Record<string, string>;

/** Every CSS custom property of the theme in one color mode. */
export function themeVariables(
  theme: Config["theme"],
  mode: Mode,
  sources: ColorSources,
): ThemeVariables {
  const { blur } = theme;
  return {
    ...schemeToCssVariables(resolveScheme(theme, mode, sources)),
    "--sp-font": `${theme.font}, system-ui, sans-serif`,
    "--sp-blur-elements": blurRadius(blur.elements),
    "--sp-blur-wallpaper": blurRadius(blur.wallpaper),
    "--sp-wallpaper-scale": blur.wallpaper.enabled
      ? String(1 + blur.wallpaper.intensity / 200)
      : "1",
  };
}

function blurRadius({
  enabled,
  intensity,
}: {
  enabled: boolean;
  intensity: number;
}) {
  return enabled ? `${intensity}px` : "0px";
}
