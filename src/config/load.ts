import type { ConfigError } from "./validate.ts";

/** URL of a file in public/, relative to the base path the app is served from. */
export function fileUrl(name: string): string {
  return `${import.meta.env.BASE_URL}${name}`;
}

export type FetchResult =
  { ok: true; text: string } | { ok: false; error: ConfigError };

/** Fetches the text of a file in public/, bypassing the browser cache. */
export async function fetchText(
  name: string,
  signal?: AbortSignal,
): Promise<FetchResult> {
  let response: Response;
  try {
    response = await fetch(fileUrl(name), { cache: "no-store", signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    return failure(`Could not load ${name}: network error`);
  }

  if (!response.ok) {
    return failure(`Could not load ${name}: HTTP ${response.status}`);
  }

  return { ok: true, text: await response.text() };
}

function failure(message: string): FetchResult {
  return { ok: false, error: { path: "", message } };
}
