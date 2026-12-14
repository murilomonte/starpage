import { useEffect, useState } from "react";
import { readCachedConfig, writeCachedConfig } from "./cache.ts";
import { fetchConfigText } from "./load.ts";
import { initialState, settle, type ConfigState } from "./state.ts";

/**
 * Renders the cached config right away and fetches config.yaml in the
 * background when the component mounts. Valid configs are cached.
 */
export function useConfig(): ConfigState {
  const [state, setState] = useState(() => initialState(readCachedConfig()));

  useEffect(() => {
    const controller = new AbortController();
    fetchConfigText(controller.signal).then(
      (fetched) => setState((current) => settle(current, fetched)),
      () => {},
    );
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (state.status === "ready") writeCachedConfig(state.text);
  }, [state]);

  return state;
}
