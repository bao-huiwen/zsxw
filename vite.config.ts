import { defineConfig } from "vite";
// Keep a single JS entry for the local, self-contained edition.
export default defineConfig({
  base: "./",
  build: { chunkSizeWarningLimit: 600 },
});
