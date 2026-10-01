/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AGENT_URL?: string
  readonly VITE_APP_NAME?: string
  readonly VITE_ENABLE_DOCUMENTS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
