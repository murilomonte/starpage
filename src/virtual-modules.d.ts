declare module "virtual:icon-overrides" {
  /** Names of the icons overridden by files in public/icons/. */
  const names: string[];
  export default names;
}

declare module "virtual:wallpapers" {
  /** An image in public/wallpapers/. */
  interface Wallpaper {
    file: string;
    /** Source color of its color scheme, or `null` if the image could not be read. */
    source: string | null;
  }

  /** The images in public/wallpapers/, sorted by file name. */
  const wallpapers: Wallpaper[];
  export default wallpapers;
}
