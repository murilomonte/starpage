import type { FetchResult } from "./load.ts";
import type { ConfigError, ValidationResult } from "./validate.ts";

/** Parses and validates the text of a file. */
export type Parser<T> = (text: string) => ValidationResult<T>;

export type FileState<T> =
  | { status: "loading" }
  | {
      status: "ready";
      value: T;
      text: string;
      /** Problems of a newer version of the file that was rejected in favor of this one. */
      warnings?: ConfigError[];
    }
  | { status: "error"; errors: ConfigError[] };

/**
 * State shown before the file arrives: the cached version, validated again
 * because the schema may have changed since it was saved.
 */
export function initialState<T>(
  cachedText: string | undefined,
  parse: Parser<T>,
): FileState<T> {
  if (cachedText === undefined) return { status: "loading" };
  const result = parse(cachedText);
  return result.success
    ? { status: "ready", value: result.value, text: cachedText }
    : { status: "loading" };
}

/**
 * Applies the fetched file. A valid version replaces the current one.
 * An invalid one keeps a version already on screen and reports its errors as
 * warnings; a failed request keeps it silently.
 */
export function settle<T>(
  current: FileState<T>,
  fetched: FetchResult,
  parse: Parser<T>,
): FileState<T> {
  if (!fetched.ok) {
    return current.status === "ready"
      ? current
      : { status: "error", errors: [fetched.error] };
  }
  if (current.status === "ready" && current.text === fetched.text) {
    return current;
  }

  const result = parse(fetched.text);
  if (result.success) {
    return { status: "ready", value: result.value, text: fetched.text };
  }
  return current.status === "ready"
    ? { ...current, warnings: result.errors }
    : { status: "error", errors: result.errors };
}
