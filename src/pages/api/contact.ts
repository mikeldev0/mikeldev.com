import type { APIRoute } from "astro";
import { Resend } from "resend";
import { buildEmailHtml } from "@/lib/contact-email";
import { contactSchema, formatInquiryType, formatTimeline } from "@/lib/schemas/contact";
import { env } from "@/lib/env";

export const prerender = false;

function formError(status: number, message: string) {
  return Response.json({ ok: false, errors: [{ field: "form", message }] }, { status });
}

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return formError(400, "JSON no válido.");
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => ({
      field: issue.path.join(".") || "form",
      message: issue.message,
    }));
    return Response.json({ ok: false, errors }, { status: 400 });
  }

  if (!env.resendApiKey)
    return formError(503, "Envío no disponible. Escribe a mikel@mikeldev.com.");
  const data = parsed.data;
  try {
    const resend = new Resend(env.resendApiKey);
    const { error } = await resend.emails.send({
      from: env.resendFromEmail,
      to: [env.contactEmailTo],
      subject: `Nuevo contacto de ${data.sender_name}`,
      html: buildEmailHtml({
        ...data,
        inquiry_type: formatInquiryType(data.inquiry_type),
        timeline: data.timeline ? formatTimeline(data.timeline) : "",
      }),
      replyTo: data.sender_email,
    });

    if (error) {
      console.error("Contact delivery failed", error.name);
      return formError(500, "Error al enviar el mensaje. Inténtalo de nuevo.");
    }

    return Response.json({ ok: true });
  } catch {
    console.error("Contact delivery unavailable");
    return formError(500, "Error interno del servidor.");
  }
};
