import { z } from "zod";
import { isValidTimeFormat } from "../widgets/clock/format.ts";

/** The 9 positions of the home screen grid, in reading order. */
export const SLOTS = [
  "top-left",
  "top-center",
  "top-right",
  "middle-left",
  "middle-center",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;

export type Slot = (typeof SLOTS)[number];

/** Widgets that can be placed in the layout. */
export const WIDGETS = [
  "clock",
  "search",
  "shortcuts",
  "weather",
  "tasks",
] as const;

export type WidgetName = (typeof WIDGETS)[number];

/** Color scheme variants supported by material-color-utilities. */
export const THEME_VARIANTS = [
  "tonal-spot",
  "vibrant",
  "expressive",
  "neutral",
  "fidelity",
  "content",
  "monochrome",
  "rainbow",
  "fruit-salad",
] as const;

export type ThemeVariant = (typeof THEME_VARIANTS)[number];

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/** An absolute http(s) URL. Other schemes (e.g. `javascript:`) are rejected. */
const httpUrl = z.string().refine(isHttpUrl, {
  message: "Must be an absolute http:// or https:// URL",
});

/** A search URL template: an http(s) URL containing the `{query}` placeholder. */
const searchUrl = z
  .string()
  .refine((value) => value.includes("{query}"), {
    message: "Must contain the {query} placeholder",
  })
  .refine((value) => isHttpUrl(value.replaceAll("{query}", "q")), {
    message: "Must be an absolute http:// or https:// URL",
  });

export const hexColor = z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i, {
  message: 'Must be a hex color, like "#4a7c59"',
});

const locale = z.string().refine(
  (value) => {
    try {
      return Intl.getCanonicalLocales(value).length === 1;
    } catch {
      return false;
    }
  },
  { message: 'Must be a valid locale, like "en-US" or "pt-BR"' },
);

/** A file name inside public/wallpapers/ (no directories). */
const wallpaperFile = z.string().regex(/^[^/\\]+$/, {
  message: "Must be a file name inside public/wallpapers/, without folders",
});

function blurSchema(enabled: boolean, intensity: number) {
  return z
    .strictObject({
      enabled: z.boolean().default(enabled),
      /** Blur radius in pixels. */
      intensity: z.number().min(0).max(64).default(intensity),
    })
    .prefault({});
}

const desktopLayoutSchema = z
  .partialRecord(z.enum(SLOTS), z.array(z.enum(WIDGETS)))
  .superRefine((layout, ctx) => {
    const seen = new Map<WidgetName, Slot>();
    for (const slot of SLOTS) {
      layout[slot]?.forEach((widget, index) => {
        const first = seen.get(widget);
        if (first) {
          ctx.addIssue({
            code: "custom",
            path: [slot, index],
            message: `Widget "${widget}" is already placed in "${first}"`,
          });
        } else {
          seen.set(widget, slot);
        }
      });
    }
  });

const layoutSchema = z
  .strictObject({
    /** Widgets in each slot of the 3x3 grid. */
    desktop: desktopLayoutSchema.default({
      "bottom-left": ["clock", "search"],
      "middle-right": ["shortcuts"],
    }),
    /**
     * Order of the widgets in the single column used on small screens.
     * Widgets left out follow in reading order of the desktop layout.
     */
    mobile: z.array(z.enum(WIDGETS)).optional(),
  })
  .superRefine((layout, ctx) => {
    const placed = new Set(Object.values(layout.desktop).flat());
    const seen = new Set<WidgetName>();
    layout.mobile?.forEach((widget, index) => {
      if (!placed.has(widget)) {
        ctx.addIssue({
          code: "custom",
          path: ["mobile", index],
          message: `Widget "${widget}" is not placed in layout.desktop`,
        });
      } else if (seen.has(widget)) {
        ctx.addIssue({
          code: "custom",
          path: ["mobile", index],
          message: `Widget "${widget}" is listed more than once`,
        });
      }
      seen.add(widget);
    });
  });

const themeSchema = z.strictObject({
  wallpaper: z
    .strictObject({
      /** File in public/wallpapers/. `null` means no wallpaper. */
      selected: wallpaperFile.nullable().default(null),
      rotation: z.enum(["off", "interval", "visit"]).default("off"),
      /** Minutes between changes, used with `rotation: interval`. */
      interval: z.number().int().positive().default(60),
    })
    .prefault({}),
  mode: z.enum(["auto", "light", "dark"]).default("auto"),
  colors: z
    .strictObject({
      source: z.enum(["wallpaper", "user", "default"]).default("default"),
      /** Used with `source: default`. */
      accent: hexColor.default("#4a7c59"),
      /** Used with `source: default` and `source: wallpaper`. */
      variant: z.enum(THEME_VARIANTS).default("tonal-spot"),
      contrast: z.number().min(-1).max(1).default(0),
    })
    .prefault({}),
  blur: z
    .strictObject({
      /** Frosted glass effect behind widgets and dialogs. */
      elements: blurSchema(true, 12),
      /** Blur applied to the wallpaper itself. */
      wallpaper: blurSchema(false, 8),
    })
    .prefault({}),
  font: z.string().min(1).default("system-ui"),
  /**
   * `default` uses the built-in icons; `user` uses the SVG files in
   * public/icons/, falling back to the built-in icon for missing files.
   */
  icons: z.enum(["default", "user"]).default("default"),
});

const clockSchema = z.strictObject({
  /** Time format using the tokens HH, H, hh, h, mm, ss and a. */
  format: z
    .string()
    .min(1)
    .refine(isValidTimeFormat, {
      message: "Use only HH, H, hh, h, mm, ss and a, plus separators",
    })
    .default("HH:mm"),
  showDate: z.boolean().default(true),
});

const searchEngineSchema = z.strictObject({
  /** Identifier, also typed after "@" to pick the engine. */
  key: z.string().regex(/^[a-z0-9-]+$/, {
    message: "Must use only lowercase letters, digits and hyphens",
  }),
  name: z.string().min(1),
  url: searchUrl,
});

const searchSchema = z
  .strictObject({
    /** Key of the engine used when none is picked with "@". */
    default: z.string().default("ddg"),
    placeholder: z.string().default("Search"),
    engines: z
      .array(searchEngineSchema)
      .min(1)
      .default([
        {
          key: "ddg",
          name: "DuckDuckGo",
          url: "https://duckduckgo.com/?q={query}",
        },
        {
          key: "g",
          name: "Google",
          url: "https://www.google.com/search?q={query}",
        },
      ]),
  })
  .superRefine((search, ctx) => {
    const keys = new Set<string>();
    search.engines.forEach((engine, index) => {
      if (keys.has(engine.key)) {
        ctx.addIssue({
          code: "custom",
          path: ["engines", index, "key"],
          message: `Duplicate engine key "${engine.key}"`,
        });
      }
      keys.add(engine.key);
    });
    if (!keys.has(search.default)) {
      ctx.addIssue({
        code: "custom",
        path: ["default"],
        message: `No engine with key "${search.default}"`,
      });
    }
  });

const weatherLocationSchema = z.strictObject({
  /** Name shown in the widget, e.g. "Lisbon, Portugal". */
  name: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const weatherSchema = z.strictObject({
  /**
   * Location used when the browser does not provide one. Use the center of
   * a city, never a personal address: config.yaml is public.
   */
  fallback: weatherLocationSchema.optional(),
  /** `metric` shows °C; `imperial` shows °F. */
  units: z.enum(["metric", "imperial"]).default("metric"),
});

const shortcutSchema = z.strictObject({
  name: z.string().min(1),
  url: httpUrl,
  /** `false` hides the shortcut without deleting it. */
  enabled: z.boolean().default(true),
});

export const configSchema = z.strictObject({
  title: z.string().default("Starpage"),
  /** Locale for dates and numbers. When omitted, the browser's is used. */
  locale: locale.optional(),
  layout: layoutSchema.prefault({}),
  theme: themeSchema.prefault({}),
  clock: clockSchema.prefault({}),
  search: searchSchema.prefault({}),
  weather: weatherSchema.prefault({}),
  shortcuts: z.array(shortcutSchema).default([]),
});

/** The config after validation, with every default filled in. */
export type Config = z.output<typeof configSchema>;

/** The config as written in config.yaml, where most fields are optional. */
export type ConfigInput = z.input<typeof configSchema>;
