const baseUrl = (process.env.BASE_URL || "https://www.mikeldev.com").replace(/\/$/, "");
const crawlerUserAgents = [
  "ChatGPT-User",
  "ClaudeBot",
  "Google-Extended",
  "ora-agent",
  "DeepSeekBot",
];
const profilePath = "/api/v1/profile";
const resourcesPath = "/api/v1/resources";
const apiCatalogPath = "/.well-known/api-catalog";
const aiCatalogPath = "/.well-known/ai-catalog.json";

let failures = 0;

function check(condition, label, detail = "") {
  if (condition) {
    console.log(`PASS ${label}`);
    return;
  }
  failures += 1;
  console.error(`FAIL ${label}${detail ? `: ${detail}` : ""}`);
}

async function request(path, init = {}) {
  return fetch(`${baseUrl}${path}`, { signal: AbortSignal.timeout(15000), ...init });
}

async function representation(path, accept, type = accept, status = 200) {
  const response = await request(path, { headers: { Accept: accept } });
  check(
    response.status === status,
    `${path} (${accept}) status ${status}`,
    `HTTP ${response.status}`
  );
  check(response.headers.get("content-type")?.includes(type), `${path} returns ${type}`);
  return response;
}

for (const userAgent of crawlerUserAgents) {
  const response = await request("/", { headers: { "User-Agent": userAgent } });
  const body = await response.text();
  check(
    response.status === 200 && body.includes("Mikel Echeverria"),
    `crawler reachability ${userAgent}`,
    `HTTP ${response.status}`
  );
}

const htmlResponse = await representation("/", "text/html");
const html = await htmlResponse.text();
check(
  htmlResponse.headers.get("cache-control")?.includes("no-transform"),
  "HTML prevents intermediary transformations"
);
const rawText = html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim();
check(
  (htmlResponse.headers.get("vary") || "").toLowerCase().includes("accept"),
  "HTML Vary includes Accept"
);
check(/<h1[\s>]/i.test(html), "raw HTML contains H1");
check(
  rawText.length >= 500,
  "raw HTML contains at least 500 text characters",
  `${rawText.length} chars`
);
check(
  (htmlResponse.headers.get("link") || "").includes("service-desc"),
  "HTML advertises OpenAPI service description"
);
check(
  (htmlResponse.headers.get("link") || "").includes("api-catalog"),
  "HTML advertises RFC 9727 API catalog"
);

const markdownResponse = await representation("/", "text/markdown");
const markdown = await markdownResponse.text();
check(
  (markdownResponse.headers.get("vary") || "").toLowerCase().includes("accept"),
  "Markdown Vary includes Accept"
);
check(markdown.startsWith("# Mikel Echeverria"), "Markdown homepage body");

const rejected = await request("/", { headers: { Accept: "application/pdf" } });
check(rejected.status === 406, "unsupported representation returns 406", `HTTP ${rejected.status}`);

const missingHtml = await request("/agent-readiness-probe-not-found", {
  headers: { Accept: "text/html" },
});
check(missingHtml.status === 404, "HTML missing path returns 404", `HTTP ${missingHtml.status}`);

const missingMarkdown = await request("/agent-readiness-probe-not-found", {
  headers: { Accept: "text/markdown" },
});
const missingBody = await missingMarkdown.text();
check(
  missingMarkdown.status === 404,
  "Markdown missing path returns 404",
  `HTTP ${missingMarkdown.status}`
);
check(
  missingMarkdown.headers.get("content-type")?.includes("text/markdown"),
  "Markdown 404 content type"
);
check(
  /llms\.txt/.test(missingBody) && /sitemap\.xml/.test(missingBody),
  "Markdown 404 recovery links"
);

const openApiResponse = await representation(
  "/openapi.json",
  "application/json",
  "application/vnd.oai.openapi+json"
);
const openApi = await openApiResponse.json();
const profileOperation = openApi.paths?.[profilePath]?.get;
const resourcesOperation = openApi.paths?.[resourcesPath]?.get;
check(openApi.openapi === "3.1.0", "OpenAPI version");
check(
  openApi.servers?.[0]?.url === new URL(baseUrl).origin,
  "OpenAPI resolves operations against current host"
);
check(Boolean(profileOperation?.operationId), "OpenAPI versioned profile operationId");
check(
  profileOperation?.responses?.["200"]?.content?.["application/json"]?.schema?.type === "object",
  "OpenAPI operation declares typed response schema"
);
check(
  profileOperation?.responses?.["429"]?.content?.["application/json"]?.schema?.type === "object",
  "OpenAPI documents typed rate-limit error"
);
check(
  profileOperation?.responses?.default?.content?.["application/json"]?.schema?.type === "object",
  "OpenAPI documents typed default error response"
);
check(
  openApi.paths?.["/api/profile"]?.get?.deprecated === true &&
    Boolean(openApi.paths?.["/api/profile"]?.get?.responses?.["308"]),
  "OpenAPI documents legacy alias deprecation"
);
check(
  resourcesOperation?.operationId === "getPortfolioResourcesV1",
  "OpenAPI documents versioned resources operationId"
);
check(
  resourcesOperation?.responses?.["200"]?.content?.["application/json"]?.schema?.type === "object",
  "OpenAPI declares typed resources response schema"
);
check(
  profileOperation?.["x-ai-function"]?.parameters?.type === "object",
  "OpenAPI operation exposes function-calling descriptor"
);

const apiCatalogResponse = await representation(apiCatalogPath, "application/linkset+json");
const apiCatalog = await apiCatalogResponse.json();
check(
  apiCatalogResponse.headers.get("content-type")?.includes("rfc9727"),
  "RFC 9727 API catalog profile"
);
check(
  apiCatalog?.linkset?.[0]?.item?.some(
    (item) => item.href === `${new URL(baseUrl).origin}${profilePath}`
  ),
  "RFC 9727 API catalog exposes profile endpoint"
);

const aiCatalogResponse = await representation(aiCatalogPath, "application/ai-catalog+json");
const aiCatalog = await aiCatalogResponse.json();
check(aiCatalog?.specVersion === "1.0", "AI Catalog spec version");
check(
  aiCatalog?.entries?.every((entry) => /^urn:air:mikeldev\.com:/.test(entry.identifier)),
  "AI Catalog domain-anchored entry identifiers"
);
check(
  aiCatalog?.entries?.every((entry) => entry.url.startsWith(`${new URL(baseUrl).origin}/`)),
  "AI Catalog resolves artifacts against current host"
);

const agentGuideResponse = await representation("/agents.md", "text/markdown");
const agentGuide = await agentGuideResponse.text();
check(
  agentGuide.includes("GET /api/v1/profile") && agentGuide.includes("/.well-known/api-catalog"),
  "agent discovery file guidance"
);

const profileResponse = await representation(profilePath, "application/json");
const profile = await profileResponse.json();
check(
  Boolean(profileResponse.headers.get("ratelimit-policy")),
  "public profile API advertises RateLimit-Policy"
);
check(
  /^"profile";r=\d+;t=60$/.test(profileResponse.headers.get("ratelimit") || ""),
  "public profile API advertises RFC RateLimit header"
);
check(
  profileResponse.headers.get("x-ratelimit-limit") === "120",
  "public profile API advertises compatibility quota"
);
check(
  (profileResponse.headers.get("link") || "").includes("api-catalog"),
  "public profile API advertises API catalog"
);
check(
  profile?.ok === true && profile?.data?.name === "Mikel Echeverria",
  "public profile API payload"
);

const jsonLd = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
const graph = jsonLd ? JSON.parse(jsonLd[1])["@graph"] : [];
const person = graph.find((node) => node["@type"] === "Person");
const page = graph.find((node) => node["@type"] === "ProfilePage");
check(
  Boolean(person?.["@id"]) && page?.mainEntity?.["@id"] === person["@id"],
  "ProfilePage identifies the portfolio owner"
);
check(
  person?.jobTitle === profile.data?.role &&
    person?.description === profile.data?.summary &&
    markdown.includes(profile.data?.summary),
  "JSON-LD, Markdown and public API describe the same profile"
);

const resourcesResponse = await representation("/api/v1/resources", "application/json");
const resources = await resourcesResponse.json();
check(
  /^"profile";r=\d+;t=60$/.test(resourcesResponse.headers.get("ratelimit") || ""),
  "public resources API advertises RFC RateLimit header"
);
check(
  (resourcesResponse.headers.get("link") || "").includes("api-catalog"),
  "public resources API advertises API catalog"
);
check(
  resources?.ok === true && resources?.data?.resources?.github === "https://github.com/mikeldev0",
  "public resources API payload"
);

const legacyResponse = await request("/api/profile", { redirect: "manual" });
check(
  legacyResponse.status === 308,
  "legacy API route redirects permanently",
  `HTTP ${legacyResponse.status}`
);
check(
  /^@\d+$/.test(legacyResponse.headers.get("deprecation") || ""),
  "legacy API route signals RFC deprecation date"
);
check(Boolean(legacyResponse.headers.get("sunset")), "legacy API route signals sunset date");

const missingApiResponse = await representation(
  "/api/v1/agent-readiness-probe-not-found",
  "application/json",
  "application/json",
  404
);
const missingApi = await missingApiResponse.json();
check(
  missingApi?.ok === false &&
    missingApi?.error?.code === "not_found" &&
    Boolean(missingApi?.error?.hint),
  "missing API route structured error"
);

for (const path of [
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/about",
  "/contact",
  "/privacy",
  "/developers",
  "/agents.md",
  "/index.md",
  "/about.md",
  "/contact.md",
  "/privacy.md",
  "/developers.md",
  "/openapi.json",
  apiCatalogPath,
  aiCatalogPath,
  profilePath,
  resourcesPath,
]) {
  const response = await request(path);
  check(response.status === 200, `public endpoint ${path}`, `HTTP ${response.status}`);
}

if (failures > 0) {
  console.error(`\n${failures} agent-readiness verification(s) failed for ${baseUrl}.`);
  process.exit(1);
}
console.log(`\nAll agent-readiness verifications passed for ${baseUrl}.`);
