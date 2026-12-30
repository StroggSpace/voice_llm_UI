import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const BACKEND = "http://127.0.0.1:8765";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      injectRegister: null,
      includeAssets: ["favicon.svg", "icons/*.png"],
      manifest: {
        id: "/",
        name: "Голосовой ассистент",
        short_name: "Ассистент",
        description: "Голосовой ассистент",
        lang: "ru",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "any",
        background_color: "#090b0d",
        theme_color: "#090b0d",
        categories: ["productivity", "utilities"],
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        shortcuts: [
          {
            name: "Голосовой диалог",
            short_name: "Голос",
            url: "/?action=voice",
            icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Задачи",
            short_name: "Задачи",
            url: "/?view=tasks",
            icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Настройки голоса",
            short_name: "Настройки",
            url: "/?settings=1",
            icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
          },
        ],
        launch_handler: { client_mode: "focus-existing" },
        prefer_related_applications: false,
        screenshots: [
          {
            src: "/screenshots/mobile-dark.png",
            sizes: "780x1688",
            type: "image/png",
            form_factor: "narrow",
            label: "Диалог с голосовым ассистентом",
          },
          {
            src: "/screenshots/desktop-dark.png",
            sizes: "2400x1378",
            type: "image/png",
            form_factor: "wide",
            label: "Рабочее пространство ассистента",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,svg,woff2}", "icons/*.png"],
        globIgnores: ["splash/**", "screenshots/**"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//, /^\/healthz/, /^\/ws/],
        cleanupOutdatedCaches: true,
        skipWaiting: false,
        clientsClaim: false,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: false,
      },
      "/healthz": {
        target: BACKEND,
        changeOrigin: false,
      },
      "/ws": {
        target: BACKEND,
        ws: true,
        changeOrigin: false,
      },
    },
  },
});
