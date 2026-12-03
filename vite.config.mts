import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/* The site is plain HTML pages; this builds the React islands they mount
   (islands/main.tsx: Kokonut UI and shadcn/ui components) into one script
   and one stylesheet, assets/ui/ui.js and assets/ui/ui.css, which every page
   loads. `npm run build`; the Pages workflow runs it on every push. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, ".") } },
  base: "./",
  build: {
    outDir: "assets/ui",
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: {
      input: path.resolve(import.meta.dirname, "islands/main.tsx"),
      output: {
        format: "es",
        entryFileNames: "ui.js",
        chunkFileNames: "ui-[name]-[hash].js",
        assetFileNames: "ui[extname]",
      },
    },
  },
});
