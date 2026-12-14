import assert from "node:assert/strict";
import test from "node:test";
import { contactSchema } from "../src/lib/schemas/contact.ts";
import { buildEmailHtml } from "../src/lib/contact-email.ts";

const inquiry = {
  sender_name: "Ana",
  sender_email: "ana@example.com",
  inquiry_type: "project",
  message: "Hola, ¿podemos hablar?",
};

test("contact rejects blank fields, invalid choices and multiline subjects", () => {
  for (const [field, value] of [
    ["sender_name", "  "],
    ["sender_name", "Ana\r\nBcc: other@example.com"],
    ["sender_email", "invalid"],
    ["inquiry_type", ""],
    ["timeline", "unknown"],
    ["message", "           "],
    ["message", "a".repeat(5001)],
  ]) {
    const result = contactSchema.safeParse({ ...inquiry, [field]: value });
    assert.equal(result.success, false, field);
    assert.deepEqual(result.error.issues[0].path, [field]);
  }
});

test("contact email escapes user content, preserves line breaks and omits request metadata", () => {
  const data = contactSchema.parse({
    ...inquiry,
    sender_name: " Ana & Luis ",
    message: "<strong>Hola</strong>\nSegunda línea",
    company: 'A "company"',
    source_page: "https://example.com/?token=private",
    ip_address: "192.0.2.1",
  });
  const html = buildEmailHtml(data);
  assert.match(html, /Ana &amp; Luis/);
  assert.match(html, /A &quot;company&quot;/);
  assert.match(html, /&lt;strong&gt;Hola&lt;\/strong&gt;<br>Segunda línea/);
  assert.doesNotMatch(html, /<strong>|token=private|192\.0\.2\.1/);
});
