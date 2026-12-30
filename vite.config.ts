import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { app } from './app.config'

const icon96 = [{ src: '/icons/icon-96.png', sizes: '96x96', type: 'image/png' }]

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'app-config-html', // fills the %PLACEHOLDERS% in index.html
      transformIndexHtml: (html) =>
        html.replace(/%APP_(\w+)%/g, (match, key: string) => {
          const values: Record<string, string> = {
            NAME: app.name,
            DESCRIPTION: app.description,
            THEME: app.themeColor,
            LANG: app.lang,
          }
          return values[key]?.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') ?? match
        }),
    },
    VitePWA({
      strategies: 'injectManifest', // we write our own service worker
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt', // the user decides when to update
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: ['screenshots/**'], // only used by the install dialog
      },
      manifest: {
        id: '/',
        name: app.name,
        short_name: app.shortName,
        description: app.description,
        lang: app.lang,
        theme_color: app.themeColor,
        background_color: app.backgroundColor,
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [{ name: 'Settings', url: '/settings', icons: icon96 }],
        share_target: {
          action: '/share-target',
          method: 'POST',
          enctype: 'multipart/form-data',
          params: { files: [{ name: 'photos', accept: ['image/*'] }] },
        },
        screenshots: [
          { src: '/screenshots/mobile.png', sizes: '780x1688', type: 'image/png', label: 'Home on a phone' },
          { src: '/screenshots/wide.png', sizes: '1280x720', type: 'image/png', form_factor: 'wide', label: 'Home on a desktop' },
        ],
      },
    }),
  ],
})
