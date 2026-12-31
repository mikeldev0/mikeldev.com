import assert from "node:assert/strict";
import test from "node:test";
import { fetchPinnedRepos } from "../src/lib/github-projects.ts";

const fetchPins = (token = "test-token") =>
  fetchPinnedRepos("mikeldev0", token, "https://api.github.com/graphql");

test("pinned projects preserve GitHub order and usable results on partial errors", async (t) => {
  const repo = (name) => ({
    name,
    nameWithOwner: `mikeldev0/${name}`,
    url: `https://github.com/mikeldev0/${name}`,
  });
  const nodes = [
    { ...repo("swiss-open-data-mcp"), homepageUrl: "https://swissdatamcp.ch", languages: null },
    null,
    { ...repo("bad-link"), url: "javascript:void(0)" },
    { ...repo("no-homepage"), homepageUrl: "data:text/html,test" },
    { ...repo("private"), isPrivate: true },
    { ...repo("proyectosJS"), languages: { nodes: [null, { name: "JavaScript" }] } },
  ];
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { user: { pinnedItems: { nodes } } }, errors: [{ message: "partial" }] })
  );
  const pins = await fetchPins();
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.github.com/graphql");
  assert.equal(options.headers.Authorization, "Bearer test-token");
  assert.ok(options.headers["User-Agent"]);
  assert.deepEqual(JSON.parse(options.body).variables, { login: "mikeldev0", first: 6 });
  assert.deepEqual(
    pins.map((pin) => pin.title),
    ["swiss-open-data-mcp", "no-homepage", "proyectosJS"]
  );
  assert.equal(pins[0].link, "https://swissdatamcp.ch");
  assert.match(pins[0].description, /Publicado en ChatGPT/);
  assert.deepEqual(pins[0].extraLinks, [
    {
      label: "ChatGPT",
      href: "https://chatgpt.com/plugins/plugin_asdk_app_6b21b648c2f081918189de875c7e7d74",
    },
    { label: "Claude", href: "https://claude.ai/directory/connectors/swiss-open-data-mcp" },
  ]);
  assert.deepEqual(pins[0].tags, []);
  assert.equal(pins[1].link, undefined);
  assert.equal(pins[2].link, "https://m.mikeldev.com/proyectos");
  assert.deepEqual(pins[2].tags, [{ name: "JavaScript" }]);
});

test("static fallback remains available without credentials or when GitHub fails", async (t) => {
  const request = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 })
  );
  assert.deepEqual(await fetchPins(""), []);
  assert.equal(request.mock.callCount(), 0);
  assert.deepEqual(await fetchPins(), []);
  request.mock.mockImplementation(async () => Response.json({ errors: [{ message: "invalid" }] }));
  assert.deepEqual(await fetchPins(), []);
});
