import { z } from "zod";
import { COLOR_ROLES, type ColorScheme, type Mode } from "../theme/scheme.ts";
import { parseYaml } from "./parse.ts";
import { hexColor } from "./schema.ts";
import { validateWith, type ValidationResult } from "./validate.ts";

const schemeSchema = z.strictObject(
  Object.fromEntries(COLOR_ROLES.map((role) => [role, hexColor])) as Record<
    keyof ColorScheme,
    typeof hexColor
  >,
);

/** Schema of colors.yaml: every color role, for light and dark mode. */
export const colorsSchema = z.strictObject({
  light: schemeSchema,
  dark: schemeSchema,
});

/** The color scheme from colors.yaml, used with `theme.colors.source: user`. */
export type UserColors = Record<Mode, ColorScheme>;

/** Parses the text of colors.yaml and validates it. */
export function parseColorsText(text: string): ValidationResult<UserColors> {
  return parseYaml(text, (data, locate) =>
    validateWith(colorsSchema, data, locate),
  );
}
