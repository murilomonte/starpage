/**
 * localStorage key of the last valid config.yaml. It includes the base path
 * because every page under `user.github.io` shares the same localStorage.
 */
export const CACHE_KEY = `starpage:config:${import.meta.env.BASE_URL}`;

type TextStorage = Pick<Storage, "getItem" | "setItem">;

/** localStorage, or nothing when the browser blocks it. */
function browserStorage(): TextStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Reads the text of the last valid config.yaml, if any. */
export function readCachedConfig(
  storage = browserStorage(),
): string | undefined {
  try {
    return storage?.getItem(CACHE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

/** Saves the text of a valid config.yaml. Fails silently when storage is unavailable or full. */
export function writeCachedConfig(
  text: string,
  storage = browserStorage(),
): void {
  try {
    storage?.setItem(CACHE_KEY, text);
  } catch {
    return;
  }
}
