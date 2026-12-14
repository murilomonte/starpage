import { parseConfigText } from "./parse.ts";
import type { ValidationResult } from "./validate.ts";

/** URL of config.yaml, relative to the base path the app is served from. */
export const CONFIG_URL = `${import.meta.env.BASE_URL}config.yaml`;

/** Fetches config.yaml, bypassing the browser cache, and validates it. */
export async function loadConfig(
  signal?: AbortSignal,
): Promise<ValidationResult> {
  let response: Response;
  try {
    response = await fetch(CONFIG_URL, { cache: "no-store", signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    return failure("Could not load config.yaml: network error");
  }

  if (!response.ok) {
    return failure(`Could not load config.yaml: HTTP ${response.status}`);
  }

  return parseConfigText(await response.text());
}

function failure(message: string): ValidationResult {
  return { success: false, errors: [{ path: "", message }] };
}
