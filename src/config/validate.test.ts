import { describe, expect, it } from "vitest";
import { formatPath, validateConfig, type ConfigError } from "./validate.ts";

function errorsOf(data: unknown): ConfigError[] {
  const result = validateConfig(data);
  if (result.success) throw new Error("Expected validation to fail");
  return result.errors;
}

function configOf(data: unknown) {
  const result = validateConfig(data);
  if (!result.success) {
    throw new Error(
      `Expected a valid config: ${JSON.stringify(result.errors)}`,
    );
  }
  return result.value;
}

describe("formatPath", () => {
  it("joins keys with dots and indexes with brackets", () => {
    expect(formatPath(["shortcuts", 2, "url"])).toBe("shortcuts[2].url");
    expect(formatPath(["layout", "desktop", "top-left", 0])).toBe(
      "layout.desktop.top-left[0]",
    );
    expect(formatPath([])).toBe("");
  });
});

describe("defaults", () => {
  it("fills every default for an empty config", () => {
    const config = configOf({});
    expect(config.title).toBe("Starpage");
    expect(config.locale).toBeUndefined();
    expect(config.layout).toEqual({
      desktop: {
        "bottom-left": ["clock", "search"],
        "middle-right": ["shortcuts"],
      },
    });
    expect(config.theme).toEqual({
      wallpaper: { selected: null, rotation: "off", interval: 60 },
      mode: "auto",
      colors: {
        source: "default",
        accent: "#4a7c59",
        variant: "tonal-spot",
        contrast: 0,
      },
      blur: {
        elements: { enabled: true, intensity: 12 },
        wallpaper: { enabled: false, intensity: 8 },
      },
      font: "system-ui",
      icons: "default",
    });
    expect(config.clock).toEqual({ format: "HH:mm", showDate: true });
    expect(config.search.default).toBe("ddg");
    expect(config.search.engines.map((engine) => engine.key)).toEqual([
      "ddg",
      "g",
    ]);
    expect(config.weather).toEqual({ units: "metric" });
    expect(config.shortcuts).toEqual([]);
  });

  it("treats an empty file (null) as an empty config", () => {
    expect(validateConfig(null).success).toBe(true);
  });

  it("fills nested defaults when a section is partially written", () => {
    const config = configOf({
      theme: { blur: { wallpaper: { intensity: 4 } } },
    });
    expect(config.theme.blur).toEqual({
      elements: { enabled: true, intensity: 12 },
      wallpaper: { enabled: false, intensity: 4 },
    });
    expect(config.theme.mode).toBe("auto");
  });

  it("enables shortcuts by default", () => {
    const config = configOf({
      shortcuts: [{ name: "GitHub", url: "https://github.com" }],
    });
    expect(config.shortcuts[0]?.enabled).toBe(true);
  });
});

describe("full example", () => {
  it("accepts a complete config", () => {
    const config = configOf({
      title: "Home",
      locale: "pt-BR",
      layout: {
        desktop: {
          "bottom-left": ["clock", "search"],
          "middle-right": ["shortcuts"],
        },
        mobile: ["search", "clock", "shortcuts"],
      },
      theme: {
        wallpaper: {
          selected: "beach.jpg",
          rotation: "interval",
          interval: 30,
        },
        mode: "dark",
        colors: { source: "wallpaper", variant: "vibrant", contrast: 0.5 },
        blur: { elements: { enabled: false }, wallpaper: { enabled: true } },
        font: "Inter",
      },
      clock: { format: "hh:mm a", showDate: false },
      search: {
        default: "g",
        engines: [
          {
            key: "g",
            name: "Google",
            url: "https://www.google.com/search?q={query}",
          },
        ],
      },
      shortcuts: [
        { name: "Reddit", url: "https://reddit.com", enabled: false },
      ],
    });
    expect(config.theme.wallpaper.selected).toBe("beach.jpg");
    expect(config.shortcuts[0]?.enabled).toBe(false);
  });
});

describe("errors", () => {
  it("reports unknown keys, so typos are not ignored", () => {
    const errors = errorsOf({ shorcuts: [] });
    expect(errors[0]?.path).toBe("");
    expect(errors[0]?.message).toContain("shorcuts");
  });

  it("reports the path of the invalid field", () => {
    const errors = errorsOf({
      shortcuts: [
        { name: "A", url: "https://a.com" },
        { name: "B", url: "https://b.com" },
        { name: "C", url: "not a url" },
      ],
    });
    expect(errors).toEqual([
      {
        path: "shortcuts[2].url",
        message: "Must be an absolute http:// or https:// URL",
      },
    ]);
  });

  it.each(["javascript:alert(1)", "data:text/html,hi", "ftp://example.com"])(
    "rejects non-http(s) shortcut URLs: %s",
    (url) => {
      expect(errorsOf({ shortcuts: [{ name: "X", url }] })[0]?.path).toBe(
        "shortcuts[0].url",
      );
    },
  );

  it("rejects unknown layout positions and widgets", () => {
    expect(
      errorsOf({ layout: { desktop: { "top-middle": ["clock"] } } })[0]?.path,
    ).toBe("layout.desktop");
    expect(
      errorsOf({ layout: { desktop: { "top-left": ["calendar"] } } })[0]?.path,
    ).toBe("layout.desktop.top-left[0]");
  });

  it("rejects weather coordinates out of range", () => {
    const errors = errorsOf({
      weather: {
        fallback: { name: "Nowhere", latitude: 91, longitude: -181 },
      },
    });
    expect(errors.map((error) => error.path)).toEqual([
      "weather.fallback.latitude",
      "weather.fallback.longitude",
    ]);
  });

  it("requires a name for the weather fallback", () => {
    expect(
      errorsOf({ weather: { fallback: { latitude: 0, longitude: 0 } } })[0]
        ?.path,
    ).toBe("weather.fallback.name");
  });

  it("rejects a widget placed in more than one position", () => {
    const errors = errorsOf({
      layout: {
        desktop: { "top-left": ["clock"], "bottom-left": ["search", "clock"] },
      },
    });
    expect(errors).toEqual([
      {
        path: "layout.desktop.bottom-left[1]",
        message: 'Widget "clock" is already placed in "top-left"',
      },
    ]);
  });

  it("rejects mobile widgets missing from the desktop layout", () => {
    const errors = errorsOf({
      layout: { desktop: { "top-left": ["clock"] }, mobile: ["search"] },
    });
    expect(errors).toEqual([
      {
        path: "layout.mobile[0]",
        message: 'Widget "search" is not placed in layout.desktop',
      },
    ]);
  });

  it("rejects repeated mobile widgets", () => {
    const errors = errorsOf({
      layout: {
        desktop: { "top-left": ["clock"] },
        mobile: ["clock", "clock"],
      },
    });
    expect(errors[0]?.path).toBe("layout.mobile[1]");
  });

  it("requires the {query} placeholder in search URLs", () => {
    const errors = errorsOf({
      search: {
        default: "x",
        engines: [{ key: "x", name: "X", url: "https://x.com/?q=" }],
      },
    });
    expect(errors[0]?.path).toBe("search.engines[0].url");
  });

  it("rejects non-http(s) search URLs", () => {
    const errors = errorsOf({
      search: {
        default: "x",
        engines: [{ key: "x", name: "X", url: "javascript:{query}" }],
      },
    });
    expect(errors[0]?.path).toBe("search.engines[0].url");
  });

  it("rejects a default engine that does not exist", () => {
    const errors = errorsOf({ search: { default: "bing" } });
    expect(errors).toEqual([
      { path: "search.default", message: 'No engine with key "bing"' },
    ]);
  });

  it("rejects duplicate engine keys", () => {
    const engine = { key: "x", name: "X", url: "https://x.com/?q={query}" };
    const errors = errorsOf({
      search: { default: "x", engines: [engine, engine] },
    });
    expect(errors[0]?.path).toBe("search.engines[1].key");
  });

  it("rejects wallpaper paths with folders", () => {
    const errors = errorsOf({
      theme: { wallpaper: { selected: "../secret.jpg" } },
    });
    expect(errors[0]?.path).toBe("theme.wallpaper.selected");
  });

  it("rejects unsupported clock format tokens", () => {
    expect(errorsOf({ clock: { format: "HH:MM" } })[0]?.path).toBe(
      "clock.format",
    );
  });

  it("rejects invalid colors, locales and ranges", () => {
    expect(errorsOf({ theme: { colors: { accent: "green" } } })[0]?.path).toBe(
      "theme.colors.accent",
    );
    expect(errorsOf({ locale: "not a locale" })[0]?.path).toBe("locale");
    expect(errorsOf({ theme: { colors: { contrast: 2 } } })[0]?.path).toBe(
      "theme.colors.contrast",
    );
  });
});
