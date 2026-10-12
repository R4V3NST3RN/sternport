import { test, expect } from "@playwright/test";
import { APP } from "./playwright.config.mjs";

const pngSize = buf => [buf.readUInt32BE(16), buf.readUInt32BE(20)].join("x");

test("manifest je platný, ikony sedí a Chromium nehlásí chyby", async ({ page, request }) => {
  await page.goto(`http://localhost:${APP}/`);
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const res = await request.get(new URL(href, page.url()).href);
  expect(res.ok()).toBe(true);
  expect(res.headers()["content-type"]).toContain("manifest+json");
  const m = await res.json();
  expect(m).toMatchObject({ id: "/", start_url: "/", scope: "/", name: "SternPort", short_name: "SternPort", display: "standalone" });
  for(const icon of m.icons){
    const img = await request.get(new URL(icon.src, res.url()).href);
    expect(img.ok(), icon.src).toBe(true);
    expect(pngSize(await img.body()), icon.src).toBe(icon.sizes);
  }
  expect(m.icons.some(i => i.purpose === "maskable")).toBe(true);

  const cdp = await page.context().newCDPSession(page);
  const { errors } = await cdp.send("Page.getAppManifest");
  expect(errors).toEqual([]);
  const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
  // Playwright kontext je vždy „incognito“ — to není vlastnost manifestu
  expect(installabilityErrors.filter(e => e.errorId !== "in-incognito")).toEqual([]);
});
