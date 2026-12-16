/**
 * localStorage key of the last valid version of a file. It includes the base
 * path because every page under `user.github.io` shares the same localStorage.
 */
export function cacheKey(name: string): string {
  return `starpage:${name}:${import.meta.env.BASE_URL}`;
}

type TextStorage = Pick<Storage, "getItem" | "setItem">;

/** localStorage, or nothing when the browser blocks it. */
function browserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Reads the text of the last valid version of a file, if any. */
export function readCachedText(
  name: string,
  storage: TextStorage | undefined = browserStorage(),
): string | undefined {
  try {
    return storage?.getItem(cacheKey(name)) ?? undefined;
  } catch {
    return undefined;
  }
}

/** Saves the text of a valid file. Fails silently when storage is unavailable or full. */
export function writeCachedText(
  name: string,
  text: string,
  storage: TextStorage | undefined = browserStorage(),
): void {
  try {
    storage?.setItem(cacheKey(name), text);
  } catch {
    return;
  }
}

/** Removes a saved file. Fails silently when storage is unavailable. */
export function removeCachedText(
  name: string,
  storage: Pick<Storage, "removeItem"> | undefined = browserStorage(),
): void {
  try {
    storage?.removeItem(cacheKey(name));
  } catch {
    return;
  }
}
