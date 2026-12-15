import { useEffect, useMemo } from "react";
import type { UserColors } from "../config/colors.ts";
import type { Config } from "../config/schema.ts";
import { cacheTheme } from "./cache.ts";
import type { ColorSources } from "./scheme.ts";
import { useColorMode } from "./useColorMode.ts";
import { themeVariables } from "./variables.ts";
import { wallpaperSourceColor } from "./wallpapers.ts";

/**
 * Applies the theme from the config as CSS custom properties on `:root`, and
 * saves it so the next visit starts with the same colors.
 * `userColors` is the scheme from colors.yaml, used with `source: user`.
 */
export function useTheme(
  theme: Config["theme"],
  userColors?: UserColors,
): void {
  const mode = useColorMode(theme.mode);
  const sources = useMemo<ColorSources>(
    () => ({
      wallpaper: wallpaperSourceColor(theme.wallpaper.selected),
      user: userColors,
    }),
    [theme.wallpaper.selected, userColors],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.colorScheme = mode;
    for (const [name, value] of Object.entries(
      themeVariables(theme, mode, sources),
    )) {
      root.style.setProperty(name, value);
    }
  }, [theme, mode, sources]);

  useEffect(() => {
    cacheTheme(theme, sources);
  }, [theme, sources]);
}
