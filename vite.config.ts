import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Local: "/". GitHub Pages project site: "/<repo>/" via VITE_BASE_PATH.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
