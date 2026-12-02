import { defineConfig } from "astro/config";
import viteConfig from "./vite.config.mjs";
import { contentValidationIntegration } from "./src/content-validation";
import { siteSettings } from "./src/site";

export default defineConfig({
  site: siteSettings.url,
  integrations: [contentValidationIntegration],
  vite: viteConfig,
});
