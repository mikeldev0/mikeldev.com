/// <reference types="astro/client" />

declare module "cloudflare:workers" {
  export const env: {
    GITHUB_TOKEN?: string;
    ENABLE_HOLIDAY_EFFECTS?: string;
    RESEND_API_KEY?: string;
    RESEND_FROM_EMAIL?: string;
    CONTACT_EMAIL_TO?: string;
    GITHUB_URL?: string;
    PROFILE_RATE_LIMITER: {
      limit(options: { key: string }): Promise<{ success: boolean }>;
    };
  };
}

interface Window {
  initialLanguage?: Promise<void>;
  loadLang?: (lang: string) => Promise<void>;
  t?: (key: string) => string;
}
