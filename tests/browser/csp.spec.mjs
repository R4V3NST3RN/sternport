import { test, expect } from "@playwright/test";
import { APP } from "./playwright.config.mjs";

// 1×1 PNG místo skutečné ikony webu; skutečnou cestu přes *.gstatic.com ověří až test živé adresy
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const LOCAL = new Set(["localhost", "127.0.0.1"]);

test("běžný průchod bez porušení CSP, bez chyb v konzoli a bez sítě mimo localhost", async ({ page }) => {
  const problems = [], outside = [];
  page.on("console", m => { if(m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()} @ ${m.location().url}`); });
  page.on("pageerror", e => problems.push("pageerror: " + e.message));
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation",
    e => console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`), true));

  // síť: localhost projde, služba ikon dostane náhradu, cokoli dalšího se zablokuje a zapíše
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if(LOCAL.has(url.hostname)) return route.continue();
    if(url.href.startsWith("https://www.google.com/s2/favicons"))
      return route.fulfill({ status: 200, contentType: "image/png", body: PNG });
    outside.push(url.href);
    return route.abort();
  });

  await page.goto(`http://localhost:${APP}/`);
  await expect(page.locator("h1")).toHaveText("Home");

  // přidat odkaz (dialog s form method="dialog")
  await page.click("#addLink");
  await page.fill('dialog input[name="url"]', "github.com");
  await page.click('dialog button[type="submit"]');
  await expect(page.locator(".link")).toHaveCount(1);

  // nastavení: ikony webů zapnout → <img> ze služby ikon, písmeno zmizí po load
  await page.click("#more");
  await page.selectOption('dialog select[name="what"]', "settings");
  await page.click('dialog button[type="submit"]');
  await page.selectOption('dialog select[name="favicons"]', "on");
  await page.click('dialog button[type="submit"]');
  await expect.poll(() => page.locator(".link img.fav").evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
  await expect(page.locator(".link span.fav")).toHaveCount(0);

  // export: stažení přes blob:
  await page.click("#more");
  await page.selectOption('dialog select[name="what"]', "export");
  await page.click('dialog button[type="submit"]');
  const download = page.waitForEvent("download");
  await page.click('dialog [data-action="0"]');
  expect((await download).suggestedFilename()).toMatch(/^sternport-\d{4}-\d{2}-\d{2}\.json$/);
  await page.click('dialog button[type="submit"]');

  // vyhledávání (innerHTML s <mark>) a návrat
  await page.fill("#q", "git");
  await expect(page.locator(".result")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator(".link")).toHaveCount(1);

  expect(outside).toEqual([]);
  expect(problems).toEqual([]);
});
