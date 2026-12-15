import { useEffect, useState } from "react";
import { readCachedText, writeCachedText } from "./cache.ts";
import type { YamlFile } from "./files.ts";
import { fetchText } from "./load.ts";
import { initialState, settle, type FileState } from "./state.ts";

/**
 * Renders the cached version of a file right away and fetches it in the
 * background. Valid versions are cached. While `enabled` is false, the file
 * is not fetched.
 */
export function useYamlFile<T>(
  file: YamlFile<T>,
  enabled = true,
): FileState<T> {
  const [state, setState] = useState(() =>
    initialState(readCachedText(file.cacheName), file.parse),
  );

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetchText(file.name, controller.signal).then(
      (fetched) => setState((current) => settle(current, fetched, file.parse)),
      () => {},
    );
    return () => controller.abort();
  }, [file, enabled]);

  useEffect(() => {
    if (state.status === "ready") writeCachedText(file.cacheName, state.text);
  }, [file, state]);

  return state;
}
