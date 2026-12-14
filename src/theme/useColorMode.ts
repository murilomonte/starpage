import { useSyncExternalStore } from "react";
import type { Config } from "../config/schema.ts";
import type { Mode } from "./scheme.ts";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function subscribe(onChange: () => void) {
  darkQuery.addEventListener("change", onChange);
  return () => darkQuery.removeEventListener("change", onChange);
}

/** The color mode in effect, following the system when the mode is `auto`. */
export function useColorMode(mode: Config["theme"]["mode"]): Mode {
  const prefersDark = useSyncExternalStore(subscribe, () => darkQuery.matches);
  if (mode !== "auto") return mode;
  return prefersDark ? "dark" : "light";
}
