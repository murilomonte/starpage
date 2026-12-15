import { describe, expect, it } from "vitest";
import { cacheKey } from "../config/cache.ts";
import { configSchema } from "../config/schema.ts";
import { cachedTheme, cacheTheme, THEME_CACHE_NAME } from "./cache.ts";
import { themeVariables } from "./variables.ts";

const theme = configSchema.parse({}).theme;

describe("cachedTheme", () => {
  it("keeps the mode and the variables of both modes", () => {
    const sources = { wallpaper: "#e53935" };
    const cached = cachedTheme({ ...theme, mode: "auto" }, sources);
    expect(cached.mode).toBe("auto");
    expect(cached.variables.light).toEqual(
      themeVariables(theme, "light", sources),
    );
    expect(cached.variables.dark).toEqual(
      themeVariables(theme, "dark", sources),
    );
  });
});

describe("cacheTheme", () => {
  it("saves the theme as JSON under the theme key", () => {
    const items = new Map<string, string>();
    cacheTheme(
      theme,
      {},
      {
        getItem: (key) => items.get(key) ?? null,
        setItem: (key, value) => void items.set(key, value),
      },
    );
    expect(JSON.parse(items.get(cacheKey(THEME_CACHE_NAME))!)).toEqual(
      cachedTheme(theme, {}),
    );
  });
});
