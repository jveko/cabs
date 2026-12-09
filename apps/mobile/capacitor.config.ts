import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'dev.cabs.app',
  appName: 'Cabs',
  // SPA build of apps/web, copied here by `bun run build:web` and bundled into the native apps.
  webDir: 'www',
}

export default config
