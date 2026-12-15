import { existsSync, readdirSync } from "node:fs";
import { extname } from "node:path";

/** Image formats accepted as wallpapers. */
export const WALLPAPER_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

/** Names of the wallpaper images in `directory`, sorted. */
export function listWallpapers(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        WALLPAPER_EXTENSIONS.includes(extname(entry.name).toLowerCase()),
    )
    .map((entry) => entry.name)
    .sort();
}
