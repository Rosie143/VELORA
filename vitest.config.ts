import { defineConfig, configDefaults } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      NODE_ENV: "test",
      DISCORD_TOKEN: "vitest-placeholder-token",
      DISCORD_CLIENT_ID: "000000000000000000"
    },
    exclude: [...configDefaults.exclude, "**/dist/**"]
  }
});
