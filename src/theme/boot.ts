/**
 * Boot script, loaded as a classic blocking script in <head>.
 * It applies the theme saved on the last visit before the page is painted,
 * so the page does not flash the default colors while the app loads.
 * It is compiled on its own into a classic script, so it cannot have
 * imports or exports; types come from inline `import()` types.
 */
(() => {
  try {
    const script = document.currentScript as HTMLScriptElement | null;
    const base = script?.dataset.base;
    if (base === undefined) return;

    const saved = localStorage.getItem(`starpage:theme:${base}`);
    if (saved === null) return;

    const theme = JSON.parse(saved) as import("./cache.ts").CachedTheme;
    const mode =
      theme.mode === "auto"
        ? matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : theme.mode;

    const root = document.documentElement;
    root.style.colorScheme = mode;
    for (const [name, value] of Object.entries(theme.variables[mode])) {
      root.style.setProperty(name, value);
    }
  } catch {
    return;
  }
})();
