/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly GITHUB_URL: string;
  readonly GITHUB_TOKEN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "cloudflare:workers" {
  export const env: {
    GITHUB_TOKEN?: string;
    GITHUB_URL?: string;
    PROFILE_RATE_LIMITER: {
      limit(options: { key: string }): Promise<{ success: boolean }>;
    };
  };
}
