import { beforeAll, describe, expect, it } from "vitest";
import { compileThemeBoot } from "../../plugins/theme-boot.ts";
import { cacheKey } from "../config/cache.ts";
import { configSchema } from "../config/schema.ts";
import { cachedTheme, THEME_CACHE_NAME } from "./cache.ts";

const theme = configSchema.parse({}).theme;
const base = import.meta.env.BASE_URL;

let code = "";
beforeAll(async () => {
  code = await compileThemeBoot();
});

interface BootOptions {
  saved?: string;
  base?: string;
  prefersDark?: boolean;
}

/** Runs the compiled boot script against a fake page and returns what it applied. */
function boot({
  saved,
  base: scriptBase = base,
  prefersDark = false,
}: BootOptions) {
  const properties: Record<string, string> = {};
  const style = {
    colorScheme: "",
    setProperty: (name: string, value: string) => {
      properties[name] = value;
    },
  };
  const document = {
    currentScript: { dataset: { base: scriptBase } },
    documentElement: { style },
  };
  const items = new Map<string, string>();
  if (saved !== undefined) items.set(cacheKey(THEME_CACHE_NAME), saved);
  const localStorage = { getItem: (key: string) => items.get(key) ?? null };
  const matchMedia = () => ({ matches: prefersDark });

  new Function("document", "localStorage", "matchMedia", code)(
    document,
    localStorage,
    matchMedia,
  );
  return { colorScheme: style.colorScheme, properties };
}

function saved(mode: "auto" | "light" | "dark") {
  return JSON.stringify(cachedTheme({ ...theme, mode }, {}));
}

describe("boot script", () => {
  it("compiles to a script without imports or exports", () => {
    expect(code).not.toMatch(/^\s*(import|export)\b/m);
  });

  it("applies the saved variables of the system mode with auto", () => {
    const variables = cachedTheme(theme, {}).variables;
    expect(boot({ saved: saved("auto"), prefersDark: true })).toEqual({
      colorScheme: "dark",
      properties: variables.dark,
    });
    expect(boot({ saved: saved("auto"), prefersDark: false })).toEqual({
      colorScheme: "light",
      properties: variables.light,
    });
  });

  it("applies a fixed mode regardless of the system", () => {
    expect(boot({ saved: saved("light"), prefersDark: true }).colorScheme).toBe(
      "light",
    );
  });

  it("does nothing without a saved theme", () => {
    expect(boot({})).toEqual({ colorScheme: "", properties: {} });
  });

  it("reads only the theme of its own base path", () => {
    expect(boot({ saved: saved("dark"), base: "/other/" })).toEqual({
      colorScheme: "",
      properties: {},
    });
  });

  it("ignores a corrupted saved theme", () => {
    expect(() => boot({ saved: "{not json" })).not.toThrow();
    expect(boot({ saved: "{not json" }).properties).toEqual({});
  });
});
