import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `vite build --mode mobile` emits a client-only SPA for the Capacitor app (apps/mobile).
// It talks to the deployed Worker through VITE_API_URL (see .env.mobile).
export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tailwindcss(),
    tanstackStart(
      mode === 'mobile' ? { spa: { enabled: true, prerender: { outputPath: '/index.html' } } } : {},
    ),
    viteReact(),
  ],
}))
