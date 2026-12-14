import { z } from "zod/mini";

export const INQUIRY_OPTIONS = [
  { value: "", label: "Selecciona...", i18nKey: "form.selectDefault" },
  { value: "project", label: "Nuevo proyecto", i18nKey: "form.inquiryProject" },
  { value: "collaboration", label: "Colaboración", i18nKey: "form.inquiryCollaboration" },
  { value: "job", label: "Oportunidad laboral", i18nKey: "form.inquiryJob" },
  { value: "support", label: "Soporte", i18nKey: "form.inquirySupport" },
  { value: "other", label: "Otro", i18nKey: "form.inquiryOther" },
] as const;

export const TIMELINE_OPTIONS = [
  { value: "", label: "Selecciona...", i18nKey: "form.selectDefault" },
  { value: "asap", label: "Lo antes posible", i18nKey: "form.timelineASAP" },
  { value: "1-3", label: "1–3 meses", i18nKey: "form.timeline1to3" },
  { value: "3-6", label: "3–6 meses", i18nKey: "form.timeline3to6" },
  { value: "flexible", label: "Flexible", i18nKey: "form.timelineFlexible" },
] as const;

const inquiryValues = INQUIRY_OPTIONS.map(({ value }) => value).filter((value) => value !== "");
const timelineValues = TIMELINE_OPTIONS.map(({ value }) => value);

const optionalText = (limit: number) => z._default(z.string().check(z.maxLength(limit)), "");

export const contactSchema = z.object({
  sender_name: z
    .string()
    .check(
      z.trim(),
      z.regex(/^[^\r\n]+$/, "form.errors.nameRequired"),
      z.maxLength(100, "form.errors.nameTooLong")
    ),
  sender_email: z
    .email({ error: "form.errors.emailInvalid" })
    .check(z.minLength(1, "form.errors.emailRequired")),
  company: optionalText(200),
  phone: optionalText(30),
  inquiry_type: z.enum(inquiryValues, { error: "form.errors.inquiryRequired" }),
  budget: optionalText(200),
  timeline: z._default(z.enum(timelineValues), ""),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(10, "form.errors.messageTooShort"),
      z.maxLength(5000, "form.errors.messageTooLong")
    ),
});

export type ContactFormData = z.infer<typeof contactSchema>;

export function formatInquiryType(value: string): string {
  return INQUIRY_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function formatTimeline(value: string): string {
  return TIMELINE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}
