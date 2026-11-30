/// <reference types="vite/client" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

interface ImportMetaEnv {
  readonly VITE_API_BASE: string;
  readonly VITE_INTASEND_PUBLIC_KEY?: string;
  readonly VITE_INTASEND_BASE_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
