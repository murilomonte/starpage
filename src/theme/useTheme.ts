import { useEffect } from "react";
import type { UserColors } from "../config/colors.ts";
import type { Config } from "../config/schema.ts";
import { resolveScheme, schemeToCssVariables } from "./scheme.ts";
import { useColorMode } from "./useColorMode.ts";
import { wallpaperSourceColor } from "./wallpapers.ts";

/**
 * Applies the theme from the config as CSS custom properties on `:root`.
 * `userColors` is the scheme from colors.yaml, used with `source: user`.
 */
export function useTheme(
  theme: Config["theme"],
  userColors?: UserColors,
): void {
  const mode = useColorMode(theme.mode);

  useEffect(() => {
    const { blur } = theme;
    const scheme = resolveScheme(theme, mode, {
      wallpaper: wallpaperSourceColor(theme.wallpaper.selected),
      user: userColors,
    });
    const variables: Record<string, string> = {
      ...schemeToCssVariables(scheme),
      "--sp-font": `${theme.font}, system-ui, sans-serif`,
      "--sp-blur-elements": blurRadius(blur.elements),
      "--sp-blur-wallpaper": blurRadius(blur.wallpaper),
      "--sp-wallpaper-scale": blur.wallpaper.enabled
        ? String(1 + blur.wallpaper.intensity / 200)
        : "1",
    };

    const root = document.documentElement;
    root.style.colorScheme = mode;
    for (const [name, value] of Object.entries(variables)) {
      root.style.setProperty(name, value);
    }
  }, [theme, mode, userColors]);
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
