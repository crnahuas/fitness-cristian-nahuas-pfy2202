import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  timeout: 30000,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["json", { outputFile: "evidencias/playwright-resultados.json" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:4188",
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
  },
  projects: ["chromium", "firefox", "webkit"].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  webServer: [
    {
      command: "npm run preview -- --strictPort",
      url: "http://127.0.0.1:4188",
      reuseExistingServer: false,
    },
    {
      command:
        "npm run preview -- --port 4189 --base /fitness-cristian-nahuas-pfy2202/ --strictPort",
      url: "http://127.0.0.1:4189/fitness-cristian-nahuas-pfy2202/",
      reuseExistingServer: false,
    },
  ],
});
