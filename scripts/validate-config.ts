import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { listWallpapers } from "../plugins/wallpaper-files.ts";
import { parseColorsText } from "../src/config/colors.ts";
import { parseConfigText } from "../src/config/parse.ts";
import type { Config } from "../src/config/schema.ts";
import type { ConfigError, ValidationResult } from "../src/config/validate.ts";

/**
 * Validates public/config.yaml and public/colors.yaml with the same schemas
 * the app uses. Exits with code 1 when a file is invalid, or when colors.yaml
 * is missing but the config uses it. On GitHub Actions, each problem is also
 * printed as an annotation on its line of the file. A selected wallpaper
 * missing from public/wallpapers/ is only a warning.
 */

const PUBLIC_PATH = fileURLToPath(new URL("../public/", import.meta.url));
const WALLPAPERS_PATH = `${PUBLIC_PATH}wallpapers/`;
const IN_ACTIONS = process.env.GITHUB_ACTIONS === "true";

type Level = "error" | "warning";

function displayPath(name: string): string {
  return relative(process.cwd(), `${PUBLIC_PATH}${name}`);
}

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

function annotation(level: Level, name: string, error: ConfigError): string {
  const properties = [`file=${escapeProperty(displayPath(name))}`];
  if (error.line !== undefined) properties.push(`line=${error.line}`);
  const title = level === "error" ? `Invalid ${name}` : `${name} warning`;
  properties.push(`title=${escapeProperty(title)}`);
  const message = error.path
    ? `${error.path}: ${error.message}`
    : error.message;
  return `::${level} ${properties.join(",")}::${escapeData(message)}`;
}

/** Prints the problems of a file. Errors also set the exit code. */
function report(level: Level, name: string, problems: ConfigError[]): void {
  if (problems.length === 0) return;
  if (level === "error") {
    const count = problems.length;
    console.error(
      `${displayPath(name)} has ${count} ${count === 1 ? "error" : "errors"}:`,
    );
    for (const problem of problems) console.error(`  - ${describe(problem)}`);
    process.exitCode = 1;
  } else {
    for (const problem of problems) {
      console.warn(`  Warning: ${describe(problem)}`);
    }
  }
  if (IN_ACTIONS) {
    for (const problem of problems) {
      console.log(annotation(level, name, problem));
    }
  }
}

/** Reads and validates a file in public/. Missing files give `undefined`. */
async function check<T>(
  name: string,
  parse: (text: string) => ValidationResult<T>,
): Promise<T | undefined> {
  const path = `${PUBLIC_PATH}${name}`;
  if (!existsSync(path)) return undefined;

  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch (cause) {
    report("error", name, [
      { path: "", message: `Could not read: ${(cause as Error).message}` },
    ]);
    return undefined;
  }

  const result = parse(text);
  if (!result.success) {
    report("error", name, result.errors);
    return undefined;
  }
  console.log(`${displayPath(name)} is valid.`);
  return result.value;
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

if (!existsSync(`${PUBLIC_PATH}config.yaml`)) {
  report("error", "config.yaml", [{ path: "", message: "File not found" }]);
}

const config = await check("config.yaml", parseConfigText);
await check("colors.yaml", parseColorsText);

if (config) {
  report("warning", "config.yaml", warnings(config));

  const colorsMissing = !existsSync(`${PUBLIC_PATH}colors.yaml`);
  if (config.theme.colors.source === "user" && colorsMissing) {
    report("error", "config.yaml", [
      {
        path: "theme.colors.source",
        message: "source is user, but public/colors.yaml does not exist",
      },
    ]);
  }
}
