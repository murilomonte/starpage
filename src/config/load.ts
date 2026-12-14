import type { ConfigError } from "./validate.ts";

/** URL of config.yaml, relative to the base path the app is served from. */
export const CONFIG_URL = `${import.meta.env.BASE_URL}config.yaml`;

export type FetchResult =
  { ok: true; text: string } | { ok: false; error: ConfigError };

/** Fetches the text of config.yaml, bypassing the browser cache. */
export async function fetchConfigText(
  signal?: AbortSignal,
): Promise<FetchResult> {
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

  return { ok: true, text: await response.text() };
}

function failure(message: string): FetchResult {
  return { ok: false, error: { path: "", message } };
}
