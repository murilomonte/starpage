import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { listWallpapers } from "../plugins/wallpaper-files.ts";
import { parseConfigText } from "../src/config/parse.ts";
import type { Config } from "../src/config/schema.ts";
import type { ConfigError } from "../src/config/validate.ts";

/**
 * Validates public/config.yaml with the same schema the app uses.
 * Exits with code 1 when the config is invalid. On GitHub Actions, each
 * error is also printed as an annotation on its line of the file. A selected
 * wallpaper missing from public/wallpapers/ is only a warning.
 */

const CONFIG_PATH = fileURLToPath(
  new URL("../public/config.yaml", import.meta.url),
);
const DISPLAY_PATH = relative(process.cwd(), CONFIG_PATH);
const WALLPAPERS_PATH = fileURLToPath(
  new URL("../public/wallpapers/", import.meta.url),
);

function describe(error: ConfigError): string {
  const location = [
    error.line === undefined ? "" : `line ${error.line}`,
    error.path,
  ].filter(Boolean);
  return location.length > 0
    ? `${location.join(", ")}: ${error.message}`
    : error.message;
}

/** Escapes a value for a GitHub Actions workflow command. */
function escapeData(value: string): string {
  return value
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");
}

function escapeProperty(value: string): string {
  return escapeData(value).replaceAll(":", "%3A").replaceAll(",", "%2C");
}

function annotation(
  level: "error" | "warning",
  title: string,
  error: ConfigError,
): string {
  const properties = [`file=${escapeProperty(DISPLAY_PATH)}`];
  if (error.line !== undefined) properties.push(`line=${error.line}`);
  properties.push(`title=${escapeProperty(title)}`);
  const message = error.path
    ? `${error.path}: ${error.message}`
    : error.message;
  return `::${level} ${properties.join(",")}::${escapeData(message)}`;
}

/** Problems that do not break the page, such as a missing wallpaper. */
function warnings(config: Config): ConfigError[] {
  const { selected } = config.theme.wallpaper;
  if (selected === null || listWallpapers(WALLPAPERS_PATH).includes(selected)) {
    return [];
  }
  return [
    {
      path: "theme.wallpaper.selected",
      message: `"${selected}" was not found in public/wallpapers/; the page will show the background color instead`,
    },
  ];
}

let text: string;
try {
  text = await readFile(CONFIG_PATH, "utf8");
} catch (cause) {
  console.error(`Could not read ${DISPLAY_PATH}: ${(cause as Error).message}`);
  process.exit(1);
}

const result = parseConfigText(text);

if (result.success) {
  console.log(`${DISPLAY_PATH} is valid.`);
  for (const warning of warnings(result.config)) {
    console.warn(`  Warning: ${describe(warning)}`);
    if (process.env.GITHUB_ACTIONS === "true") {
      console.log(annotation("warning", "Config warning", warning));
    }
  }
} else {
  const count = result.errors.length;
  console.error(
    `${DISPLAY_PATH} has ${count} ${count === 1 ? "error" : "errors"}:`,
  );
  for (const error of result.errors) console.error(`  - ${describe(error)}`);
  if (process.env.GITHUB_ACTIONS === "true") {
    for (const error of result.errors) {
      console.log(annotation("error", "Invalid config", error));
    }
  }
  process.exitCode = 1;
}
