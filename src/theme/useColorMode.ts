import type { Config } from "../config/schema.ts";
import { useMediaQuery } from "../hooks/useMediaQuery.ts";
import type { Mode } from "./scheme.ts";

/** The color mode in effect, following the system when the mode is `auto`. */
export function useColorMode(mode: Config["theme"]["mode"]): Mode {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  if (mode !== "auto") return mode;
  return prefersDark ? "dark" : "light";
}
