import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// The base path comes from STARPAGE_BASE so the project works as a template:
// on GitHub Pages the deploy workflow sets it (e.g. "/starpage/"), and locally
// it defaults to the root.
export default defineConfig({
  base: process.env.STARPAGE_BASE ?? "/",
  plugins: [react()],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
