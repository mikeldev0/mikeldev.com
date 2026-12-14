import type { ContactFormData } from "@/lib/schemas/contact";

type EmailFields = Omit<ContactFormData, "inquiry_type" | "timeline"> & {
  inquiry_type: string;
  timeline: string;
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildEmailHtml(data: EmailFields, submittedAt = new Date()): string {
  const display = (value: string) => escapeHtml(value || "—");

  const sectionTitle = (title: string) => `
    <table role="presentation" style="width:100%">
      <tr>
        <td style="padding:0 0 8px 0;border-bottom:1px solid #E6E0D4">
          <p style="margin:0;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.2em;color:#B8956E;line-height:1.2">${title}</p>
        </td>
      </tr>
    </table>`;

  const dataField = (label: string, value: string, isLast = false) => `
    <tr>
      <td style="padding:10px 0;${isLast ? "" : "border-bottom:1px solid #E6E0D4;"}vertical-align:top">
        <table role="presentation" style="width:100%">
          <tr>
            <td style="font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#6E7076;padding:0 0 2px 0;line-height:1.3">${label}</td>
          </tr>
          <tr>
            <td style="font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:14px;color:#2C2E33;line-height:1.5;word-break:break-word">${value}</td>
          </tr>
        </table>
      </td>
    </tr>`;

  const contactFields = [
    dataField("Email", display(data.sender_email)),
    dataField("Empresa", display(data.company)),
    dataField("Teléfono", display(data.phone), true),
  ].join("");

  const inquiryFields = [
    dataField("Tipo", display(data.inquiry_type)),
    dataField("Presupuesto", display(data.budget)),
    dataField("Plazo", display(data.timeline), true),
  ].join("");

  const metaFields = dataField("Enviado el", submittedAt.toISOString(), true);

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:transparent;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif">
  <table role="presentation" style="width:100%;max-width:520px;margin:0 auto;padding:32px 24px">
    <tr>
      <td style="padding:0 0 32px 0">
        <table role="presentation" style="width:100%">
          <tr>
            <td style="width:36px;vertical-align:middle">
              <img src="https://www.mikeldev.com/favicon.svg" alt="" width="36" height="36" style="display:block;border-radius:8px;width:36px;height:36px">
            </td>
            <td style="padding:0 0 0 12px;vertical-align:middle">
              <p style="margin:0;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:13px;font-weight:700;color:#2C2E33;letter-spacing:-0.02em">mikeldev.com</p>
              <p style="margin:1px 0 0 0;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:10px;color:#6E7076;text-transform:uppercase;letter-spacing:0.15em">Nuevo contacto</p>
            </td>
            <td style="text-align:right;vertical-align:middle">
              <p style="margin:0;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:10px;color:#B8956E;font-weight:600;letter-spacing:0.12em">${submittedAt.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 0 16px 0">
        <p style="margin:0;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:18px;font-weight:800;color:#2C2E33;letter-spacing:-0.02em;line-height:1.2">${display(data.sender_name)}</p>
      </td>
    </tr>
    <tr><td style="padding:0 0 24px 0">
      <table role="presentation" style="width:100%">
        <tr>
          <td style="padding:0 16px 0 0;width:50%" valign="top">${sectionTitle("Contacto")}${contactFields}</td>
          <td style="padding:0 0 0 16px;width:50%" valign="top">${sectionTitle("Consulta")}${inquiryFields}</td>
        </tr>
      </table>
    </td></tr>
    <tr>
      <td style="padding:0 0 20px 0">
        <table role="presentation" style="width:100%">
          <tr><td style="padding:0 0 12px 0">${sectionTitle("Mensaje")}</td></tr>
          <tr><td style="padding:0"><p style="margin:0;font-family:'Onest Variable','Segoe UI',system-ui,sans-serif;font-size:14px;color:#2C2E33;line-height:1.7;white-space:pre-wrap">${display(data.message).replaceAll("\n", "<br>")}</p></td></tr>
        </table>
      </td>
    </tr>
    <tr><td style="padding:0"><hr style="border:none;border-top:1px solid #E6E0D4;margin:0 0 20px 0"></td></tr>
    <tr>
      <td style="padding:0">
        <table role="presentation" style="width:100%">
          <tr><td style="padding:0 0 12px 0">${sectionTitle("Metadatos")}</td></tr>
          <tr><td>${metaFields}</td></tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}
