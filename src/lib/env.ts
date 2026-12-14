import { env as bindings } from "cloudflare:workers";

export const env = {
  enableHolidayEffects:
    (bindings.ENABLE_HOLIDAY_EFFECTS ?? import.meta.env.ENABLE_HOLIDAY_EFFECTS) !== "false",
  githubToken: bindings.GITHUB_TOKEN ?? "",
  githubUrl: bindings.GITHUB_URL ?? "https://api.github.com/graphql",
  resendApiKey: bindings.RESEND_API_KEY,
  resendFromEmail: bindings.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
  contactEmailTo: bindings.CONTACT_EMAIL_TO ?? "mikel@mikeldev.com",
};
