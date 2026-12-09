/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API origin for the Capacitor build. Unset on web, where the API is same-origin. */
  readonly VITE_API_URL?: string
}
