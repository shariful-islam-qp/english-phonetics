import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // works at a domain root or in a sub-folder
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      // Everything, sounds included, is saved on the first visit.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,m4a}'] },
      manifest: {
        name: 'Sound Blocks: first words',
        short_name: 'Sound Blocks',
        description: 'Letter sounds and first words for kindergarten.',
        lang: 'en',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#eaf1f4',
        theme_color: '#14213d',
        categories: ['education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
