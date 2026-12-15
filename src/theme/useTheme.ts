import { useEffect } from "react";
import type { Config } from "../config/schema.ts";
import { resolveScheme, schemeToCssVariables } from "./scheme.ts";
import { useColorMode } from "./useColorMode.ts";
import { wallpaperSourceColor } from "./wallpapers.ts";

/** Applies the theme from the config as CSS custom properties on `:root`. */
export function useTheme(theme: Config["theme"]): void {
  const mode = useColorMode(theme.mode);

  useEffect(() => {
    const { blur } = theme;
    const wallpaperSource = wallpaperSourceColor(theme.wallpaper.selected);
    const variables: Record<string, string> = {
      ...schemeToCssVariables(resolveScheme(theme, mode, wallpaperSource)),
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
  }, [theme, mode]);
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
