import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Outpost, the concept product built with FlumeKit. Served at kachdan.com/outpost/.
export default defineConfig({
  root: "outpost",
  base: "./",
  plugins: [react()],
  build: { outDir: "../outpost-dist", emptyOutDir: true },
});
