import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["day/*/__tests/**/*.spec.ts", "src/**/*.spec.ts"],
  },
});
