import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { iconOverrides } from "./plugins/icon-overrides.ts";

export default defineConfig({
  base: process.env.STARPAGE_BASE ?? "/",
  plugins: [react(), iconOverrides()],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
