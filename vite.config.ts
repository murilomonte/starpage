import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { contentSecurityPolicy } from "./plugins/csp.ts";
import { iconOverrides } from "./plugins/icon-overrides.ts";
import { themeBoot } from "./plugins/theme-boot.ts";
import { wallpapers } from "./plugins/wallpapers.ts";

export default defineConfig({
  base: process.env.STARPAGE_BASE ?? "/",
  plugins: [
    react(),
    iconOverrides(),
    wallpapers(),
    themeBoot(),
    contentSecurityPolicy(),
  ],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
