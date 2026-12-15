import { statSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import type { Plugin } from "vite";
import { sourceColorFromPixels } from "../src/theme/source-color.ts";
import { listWallpapers } from "./wallpaper-files.ts";

const MODULE_ID = "virtual:wallpapers";
const RESOLVED_ID = `\0${MODULE_ID}`;

/** Size the images are reduced to before extracting their colors. */
const SAMPLE_SIZE = 128;

interface CachedSource {
  modified: number;
  source: string | null;
}

async function sourceColorOf(path: string): Promise<string> {
  const pixels = await sharp(path)
    .resize(SAMPLE_SIZE, SAMPLE_SIZE, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer();
  return sourceColorFromPixels(pixels);
}

/**
 * Provides `virtual:wallpapers`: the images in public/wallpapers/ with the
 * source color of each, so the color scheme of a wallpaper is known without
 * loading the image. Colors are recalculated only for images that changed.
 */
export function wallpapers(): Plugin {
  let directory = "";
  const cache = new Map<string, CachedSource>();

  return {
    name: "starpage:wallpapers",

    configResolved(config) {
      directory = resolve(config.publicDir, "wallpapers");
    },

    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined;
    },

    async load(id) {
      if (id !== RESOLVED_ID) return undefined;

      const manifest = await Promise.all(
        listWallpapers(directory).map(async (file) => {
          const path = join(directory, file);
          const modified = statSync(path).mtimeMs;
          const cached = cache.get(file);
          if (cached?.modified === modified) {
            return { file, source: cached.source };
          }

          let source: string | null = null;
          try {
            source = await sourceColorOf(path);
          } catch (error) {
            this.warn(
              `Could not read the colors of wallpapers/${file}: ${(error as Error).message}`,
            );
          }
          cache.set(file, { modified, source });
          return { file, source };
        }),
      );

      return `export default ${JSON.stringify(manifest)};`;
    },

    configureServer(server) {
      server.watcher.add(directory);
      const reload = (file: string) => {
        if (!file.startsWith(directory)) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", reload);
      server.watcher.on("change", reload);
      server.watcher.on("unlink", reload);
    },
  };
}
