const SUPPORTED_LANGS = ["en", "es", "fr", "de", "it"];

function getNested(obj, key) {
  return key.split(".").reduce((o, k) => (o || {})[k], obj);
}

window.__t = {};

window.t = function (key) {
  if (!key || typeof key !== "string") return key;
  return getNested(window.__t, key) || key;
};

let currentRequest = 0;

async function loadLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) lang = "en";
  const request = ++currentRequest;
  const res = await fetch(`/locales/${lang}.json`);
  if (!res.ok) throw new Error(`Could not load locale: ${lang}`);
  const translations = await res.json();
  if (request !== currentRequest) return;

  window.__t = translations;
  const label = document.getElementById("current-language-label");
  if (label) label.textContent = lang.toUpperCase();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const text = getNested(window.__t, key);
    if (text) {
      el.textContent = text;
    }
  });
  document.querySelectorAll("[data-i18n-role]").forEach((el) => {
    const text = getNested(window.__t, el.dataset.i18nRole);
    if (!text || typeof text !== "string") return;
    const parts = text.split("|").map((part) => part.trim());
    const role = parts[0];
    const company = parts.slice(1).join(" | ");
    if (role) el.textContent = role;
    const companyEl = el.parentElement?.querySelector("[data-i18n-company]");
    if (companyEl && company) companyEl.textContent = company;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    const html = getNested(window.__t, key);
    if (html) {
      el.innerHTML = html;
    }
  });
  document.querySelectorAll("[data-i18n-href]").forEach((el) => {
    const key = el.dataset.i18nHref;
    const href = getNested(window.__t, key);
    if (href) {
      el.href = href;
    }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    const placeholder = getNested(window.__t, key);
    if (placeholder) {
      el.setAttribute("placeholder", placeholder);
    }
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.dataset.i18nAriaLabel;
    const ariaLabel = getNested(window.__t, key);
    if (ariaLabel) {
      el.setAttribute("aria-label", ariaLabel);
    }
  });
  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent("languagechange", { detail: { lang } }));
}

const preferredLanguage =
  localStorage.getItem("lang") || localStorage.getItem("language") || navigator.language || "es";
window.initialLanguage = loadLang(preferredLanguage.slice(0, 2).toLowerCase()).catch(() => {
  // Keep the server-rendered Spanish copy when the locale is unavailable.
});
