import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

const MODULE_ID = "virtual:icon-overrides";
const RESOLVED_ID = `\0${MODULE_ID}`;

/**
 * Provides `virtual:icon-overrides`: the names of the SVG files in
 * public/icons/, which replace the default icons with the same name.
 */
export function iconOverrides(): Plugin {
  let directory = "";

  return {
    name: "starpage:icon-overrides",

    configResolved(config) {
      directory = resolve(config.publicDir, "icons");
    },

    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined;
    },

    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const names = existsSync(directory)
        ? readdirSync(directory)
            .filter((file) => file.endsWith(".svg"))
            .map((file) => file.slice(0, -".svg".length))
        : [];
      return `export default ${JSON.stringify(names)};`;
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
      server.watcher.on("unlink", reload);
    },
  };
}
