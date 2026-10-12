import { test, expect } from "@playwright/test";
import { APP, HOST } from "./playwright.config.mjs";

const app = `http://localhost:${APP}/`;
for(const [name, host, site] of [
  ["cizí site (127.0.0.1 → localhost)", `http://127.0.0.1:${HOST}`, "cross-site"],
  ["stejný site (localhost, jiný port)", `http://localhost:${HOST}`, "same-site"]
]){
  test(`rámec z ${name}: oznámení místo aplikace, bez IndexedDB`, async ({ page }) => {
    const nav = page.waitForRequest(r => r.url() === app && r.frame() !== page.mainFrame());
    await page.goto(`${host}/__frame?src=${encodeURIComponent(app)}`);
    expect(await (await nav).headerValue("sec-fetch-site")).toBe(site);   // ověří samotné nastavení testu

    const frame = page.frame({ url: app });
    await expect(frame.locator("body")).toContainText("SternPort can't run embedded in another page. Open it directly: " + app);
    await expect(frame.locator("body")).toContainText("SternPort nejde spustit vložený do jiné stránky. Otevři ho přímo: " + app);
    const links = frame.locator("a");
    await expect(links).toHaveCount(2);
    for(const a of await links.all()){
      await expect(a).toHaveAttribute("href", app);
      await expect(a).toHaveAttribute("target", "_blank");
      await expect(a).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(await frame.locator("#view").count()).toBe(0);
    expect(await frame.evaluate(() => indexedDB.databases())).toEqual([]);
  });
}
