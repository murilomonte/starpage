import { parseColorsText, type UserColors } from "./colors.ts";
import { parseConfigText } from "./parse.ts";
import type { Config } from "./schema.ts";
import type { Parser } from "./state.ts";

/** A YAML file in public/ that the app loads at runtime. */
export interface YamlFile<T> {
  /** File name inside public/. */
  name: string;
  /** Name of its entry in the cache. */
  cacheName: string;
  parse: Parser<T>;
}

export const CONFIG_FILE: YamlFile<Config> = {
  name: "config.yaml",
  cacheName: "config",
  parse: parseConfigText,
};

export const COLORS_FILE: YamlFile<UserColors> = {
  name: "colors.yaml",
  cacheName: "colors",
  parse: parseColorsText,
};
