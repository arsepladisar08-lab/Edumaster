/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GAS_EXEC_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
