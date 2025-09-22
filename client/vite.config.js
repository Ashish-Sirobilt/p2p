import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa"; // PWA plugin

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate", // Automatically update the service worker when files change
      devOptions: {
        enabled: true, // Enable the PWA plugin even in development mode
        type: 'module', // This can be 'module' or 'classic'
      },
      manifest: {
        name: "My Vite App",
        short_name: "ViteApp",
        description: "My cool Vite app with PWA",
        theme_color: "#ffffff", // Customize theme color
        icons: [
          {
            src: "/todo-icon.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/todo-ico.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
