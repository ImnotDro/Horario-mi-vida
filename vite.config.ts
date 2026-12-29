import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: null,
      workbox: {
        globPatterns: ["**/*.{js,css,html,woff2,png,webp,svg}"],
        maximumFileSizeToCacheInBytes: 4000000,
      },
      manifest: {
        name: "Pinkly — My University Companion",
        short_name: "Pinkly",
        lang: "es-CL",
        theme_color: "#fff5fa",
        background_color: "#fff5fa",
        display: "standalone",
        icons: [192, 512, 512].map((n, i) => ({
          src: "/icon" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
          purpose: i === 2 ? "maskable" : "any",
        })),
      },
    }),
  ],
});
