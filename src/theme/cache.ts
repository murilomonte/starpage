import { writeCachedText } from "../config/cache.ts";
import type { Config } from "../config/schema.ts";
import type { ColorSources } from "./scheme.ts";
import { themeVariables, type ThemeVariables } from "./variables.ts";

/** Name of the theme in the cache, read again by the boot script. */
export const THEME_CACHE_NAME = "theme";

/**
 * The resolved theme as saved for the boot script, which applies it before
 * the app loads. Both color modes are saved so `auto` can follow the system.
 */
export interface CachedTheme {
  mode: Config["theme"]["mode"];
  variables: Record<"light" | "dark", ThemeVariables>;
}

/** The theme in the form the boot script reads. */
export function cachedTheme(
  theme: Config["theme"],
  sources: ColorSources,
): CachedTheme {
  return {
    mode: theme.mode,
    variables: {
      light: themeVariables(theme, "light", sources),
      dark: themeVariables(theme, "dark", sources),
    },
  };
}

/** Saves the resolved theme for the next visit. */
export function cacheTheme(
  theme: Config["theme"],
  sources: ColorSources,
  storage?: Parameters<typeof writeCachedText>[2],
): void {
  writeCachedText(
    THEME_CACHE_NAME,
    JSON.stringify(cachedTheme(theme, sources)),
    storage,
  );
}
