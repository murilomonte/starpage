import type { Config } from "../config/schema.ts";
import { wallpaperUrl } from "../theme/wallpapers.ts";

interface WallpaperProps {
  wallpaper: Config["theme"]["wallpaper"];
}

/** The wallpaper behind the page. Without one, the background color shows. */
export function Wallpaper({ wallpaper }: WallpaperProps) {
  if (wallpaper.selected === null) return null;

  const url = wallpaperUrl(wallpaper.selected);

  return (
    <div
      className="wallpaper"
      aria-hidden="true"
      style={{ backgroundImage: `url("${url}")` }}
    />
  );
}
