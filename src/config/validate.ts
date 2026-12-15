import type { z } from "zod";
import { configSchema, type Config } from "./schema.ts";

export interface ConfigError {
  /** Location of the field, e.g. `shortcuts[2].url`. Empty for the root. */
  path: string;
  /** Line in config.yaml, when it can be found. */
  line?: number;
  message: string;
}

export type ValidationResult<T> =
  { success: true; value: T } | { success: false; errors: ConfigError[] };

/** Formats a Zod issue path as `widgets[2].location.latitude`. */
export function formatPath(path: readonly PropertyKey[]): string {
  return path.reduce<string>((result, segment) => {
    if (typeof segment === "number") return `${result}[${segment}]`;
    const key = String(segment);
    return result === "" ? key : `${result}.${key}`;
  }, "");
}

/** Finds the line in config.yaml of the field at `path`, if known. */
export type LineLocator = (path: readonly PropertyKey[]) => number | undefined;

function toConfigErrors(
  error: z.ZodError,
  locate?: LineLocator,
): ConfigError[] {
  return error.issues.map((issue) => {
    const line = locate?.(issue.path);
    return {
      path: formatPath(issue.path),
      ...(line === undefined ? {} : { line }),
      message: issue.message,
    };
  });
}

/**
 * Validates data already parsed from YAML with `schema`. An empty file
 * (`null`) is treated as an empty object, so every default applies.
 */
export function validateWith<T>(
  schema: z.ZodType<T>,
  data: unknown,
  locate?: LineLocator,
): ValidationResult<T> {
  const result = schema.safeParse(data ?? {});
  return result.success
    ? { success: true, value: result.data }
    : { success: false, errors: toConfigErrors(result.error, locate) };
}

/** Validates data already parsed from config.yaml. */
export function validateConfig(
  data: unknown,
  locate?: LineLocator,
): ValidationResult<Config> {
  return validateWith(configSchema, data, locate);
}
