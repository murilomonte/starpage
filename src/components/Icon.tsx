import { createContext, useContext, type CSSProperties } from "react";
import overrides from "virtual:icon-overrides";
import type { Config } from "../config/schema.ts";
import type { WeatherIcon } from "../widgets/weather/conditions.ts";

/**
 * Icons available to the app. Defaults live in src/assets/icons/; with the
 * `user` icon theme, a file with the same name in public/icons/ is used instead.
 */
export type IconName =
  "search" | "x" | "plus" | "map-pin" | "clipboard-list" | WeatherIcon;

export type IconTheme = Config["theme"]["icons"];

/** The icon theme from the config, read by every `Icon`. */
export const IconThemeContext = createContext<IconTheme>("default");

const defaults = import.meta.glob<string>("../assets/icons/*.svg", {
  query: "?url",
  import: "default",
  eager: true,
});

/**
 * URL of an icon. With the `user` theme, the file in public/icons/ is used
 * when it exists; otherwise the built-in icon.
 */
export function iconUrl(name: IconName, theme: IconTheme): string | undefined {
  if (theme === "user" && overrides.includes(name)) {
    return `${import.meta.env.BASE_URL}icons/${name}.svg`;
  }
  return defaults[`../assets/icons/${name}.svg`];
}

interface IconProps {
  name: IconName;
  /** Size in pixels. */
  size?: number;
  className?: string;
}

/**
 * An icon drawn in the current text color. The SVG is used as a mask, so any
 * icon file works regardless of its own colors.
 */
export function Icon({ name, size = 16, className }: IconProps) {
  const theme = useContext(IconThemeContext);
  const style = {
    "--icon": `url("${iconUrl(name, theme)}")`,
    width: size,
    height: size,
  } as CSSProperties;

  return (
    <span
      className={className ? `icon ${className}` : "icon"}
      style={style}
      aria-hidden="true"
    />
  );
}
