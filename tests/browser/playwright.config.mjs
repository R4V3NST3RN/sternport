import { defineConfig } from "@playwright/test";

export const APP = Number(process.env.APP_PORT || 18080);    // aplikace
export const HOST = Number(process.env.HOST_PORT || 18081);  // stránka, která aplikaci vkládá do rámce

export default defineConfig({
  testMatch: "*.spec.mjs",               // node --test v kořeni hledá *.test.mjs — tyhle nechá být
  workers: 1,                            // jeden prohlížeč najednou (paměť na Alfě)
  reporter: "list",
  use: { browserName: "chromium", headless: true, channel: process.env.PW_CHANNEL || undefined },
  webServer: [
    { command: `node server.mjs ${APP}`, url: `http://127.0.0.1:${APP}/`, reuseExistingServer: false },
    { command: `node server.mjs ${HOST}`, url: `http://127.0.0.1:${HOST}/__frame`, reuseExistingServer: false }
  ]
});
