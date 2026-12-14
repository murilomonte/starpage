import type { FetchResult } from "./load.ts";
import { parseConfigText } from "./parse.ts";
import type { Config } from "./schema.ts";
import type { ConfigError } from "./validate.ts";

export type ConfigState =
  | { status: "loading" }
  | { status: "ready"; config: Config; text: string }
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
 * Applies the fetched config.yaml. A valid config replaces the current one;
 * an invalid one or a failed request keeps a config already on screen.
 */
export function settle(
  current: ConfigState,
  fetched: FetchResult,
): ConfigState {
  if (!fetched.ok) return keepOrFail(current, [fetched.error]);
  if (current.status === "ready" && current.text === fetched.text) {
    return current;
  }

  const result = parseConfigText(fetched.text);
  return result.success
    ? { status: "ready", config: result.config, text: fetched.text }
    : keepOrFail(current, result.errors);
}

function keepOrFail(current: ConfigState, errors: ConfigError[]): ConfigState {
  return current.status === "ready" ? current : { status: "error", errors };
}
