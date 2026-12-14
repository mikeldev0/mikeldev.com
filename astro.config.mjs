import { defineConfig } from "astro/config";
import tailwind from "tailwindcss";
import autoprefixer from "autoprefixer";
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  site: "https://www.mikeldev.com",
  output: "server",
  vite: { css: { postcss: { plugins: [tailwind(), autoprefixer()] } } },
  adapter: cloudflare({ inspectorPort: false }),
  image: {
    domains: ["opengraph.githubassets.com"],
  },
});
