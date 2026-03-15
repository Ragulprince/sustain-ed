import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks: {
          babylon: ["@babylonjs/core"],
          babylonLoaders: ["@babylonjs/loaders"],
          react: ["react", "react-dom"],
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ["@babylonjs/core"],
  },
});
