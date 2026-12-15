import type { FetchResult } from "./load.ts";
import { parseConfigText } from "./parse.ts";
import type { Config } from "./schema.ts";
import type { ConfigError } from "./validate.ts";

export type ConfigState =
  | { status: "loading" }
  | {
      status: "ready";
      config: Config;
      text: string;
      /** Problems of a newer config.yaml that was rejected in favor of this one. */
      warnings?: ConfigError[];
    }
  | { status: "error"; errors: ConfigError[] };

/**
 * State shown before config.yaml arrives: the cached config, validated again
 * because the schema may have changed since it was saved.
 */
export function initialState(cachedText: string | undefined): ConfigState {
  if (cachedText === undefined) return { status: "loading" };
  const result = parseConfigText(cachedText);
  return result.success
    ? { status: "ready", config: result.config, text: cachedText }
    : { status: "loading" };
}

/**
 * Applies the fetched config.yaml. A valid config replaces the current one.
 * An invalid one keeps a config already on screen and reports its errors as
 * warnings; a failed request keeps it silently.
 */
export function settle(
  current: ConfigState,
  fetched: FetchResult,
): ConfigState {
  if (!fetched.ok) {
    return current.status === "ready"
      ? current
      : { status: "error", errors: [fetched.error] };
  }
  if (current.status === "ready" && current.text === fetched.text) {
    return current;
  }

  const result = parseConfigText(fetched.text);
  if (result.success) {
    return { status: "ready", config: result.config, text: fetched.text };
  }
  return current.status === "ready"
    ? { ...current, warnings: result.errors }
    : { status: "error", errors: result.errors };
}
