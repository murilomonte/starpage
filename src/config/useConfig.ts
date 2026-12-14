import { useEffect, useState } from "react";
import { loadConfig } from "./load.ts";
import type { Config } from "./schema.ts";
import type { ConfigError } from "./validate.ts";

export type ConfigState =
  | { status: "loading" }
  | { status: "ready"; config: Config }
  | { status: "error"; errors: ConfigError[] };

/** Loads config.yaml once, when the component mounts. */
export function useConfig(): ConfigState {
  const [state, setState] = useState<ConfigState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    loadConfig(controller.signal).then(
      (result) =>
        setState(
          result.success
            ? { status: "ready", config: result.config }
            : { status: "error", errors: result.errors },
        ),
      () => {},
    );
    return () => controller.abort();
  }, []);

  return state;
}
