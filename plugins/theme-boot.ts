import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { transformWithOxc, type Plugin } from "vite";

const SOURCE_PATH = fileURLToPath(
  new URL("../src/theme/boot.ts", import.meta.url),
);

/** File name of the boot script in the built site. */
const FILE_NAME = "theme-boot.js";

/** Compiles src/theme/boot.ts into a classic script. */
export async function compileThemeBoot(): Promise<string> {
  const source = await readFile(SOURCE_PATH, "utf8");
  const { code } = await transformWithOxc(source, SOURCE_PATH, { lang: "ts" });
  return code;
}

/**
 * Serves and emits theme-boot.js, the script that applies the saved theme
 * before the app loads, and adds it to <head>. It is a file of
 * its own instead of inline code, so a CSP with `script-src 'self'` allows it.
 */
export function themeBoot(): Plugin {
  let base = "/";

  return {
    name: "starpage:theme-boot",

    configResolved(config) {
      base = config.base;
    },

    transformIndexHtml() {
      return [
        {
          tag: "script",
          attrs: { src: `${base}${FILE_NAME}`, "data-base": base },
          injectTo: "head",
        },
      ];
    },

    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        if (request.url?.split("?")[0] !== `${base}${FILE_NAME}`) {
          return next();
        }
        try {
          response.setHeader("Content-Type", "text/javascript");
          response.end(await compileThemeBoot());
        } catch (error) {
          next(error);
        }
      });
    },

    async generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: FILE_NAME,
        source: await compileThemeBoot(),
      });
    },
  };
}
