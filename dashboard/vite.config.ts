import { defineConfig } from "vitest/config";

export default defineConfig({
  // Publicado em https://gmsbarbara.github.io/analise-ecommerce/
  base: "/analise-ecommerce/",
  test: { environment: "jsdom" },
});
