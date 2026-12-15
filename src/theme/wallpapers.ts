import manifest from "virtual:wallpapers";

/**
 * Access to the wallpapers in public/wallpapers/. Components use these
 * functions instead of the build-time manifest, so its origin can change.
 */

/** URL of a wallpaper file. */
export function wallpaperUrl(file: string): string {
  return `${import.meta.env.BASE_URL}wallpapers/${encodeURIComponent(file)}`;
}

/** Source color of a wallpaper, if the file exists and could be read. */
export function wallpaperSourceColor(file: string | null): string | undefined {
  if (file === null) return undefined;
  return (
    manifest.find((wallpaper) => wallpaper.file === file)?.source ?? undefined
  );
}
