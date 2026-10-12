// CSP v <meta>: hash ve script-src musí odpovídat jedinému inline skriptu (jinak prohlížeč aplikaci nespustí).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("index.html má právě jeden <script> a CSP <meta> před ním", () => {
  assert.equal((html.match(/<script\b/g) || []).length, 1);
  const meta = html.indexOf('<meta http-equiv="Content-Security-Policy"');
  assert.ok(meta > 0 && meta < html.indexOf("<script>"), "CSP <meta> chybí nebo je až za skriptem");
});

test("hash ve script-src odpovídá obsahu skriptu", () => {
  const source = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, "\n");
  const actual = "sha256-" + createHash("sha256").update(source, "utf8").digest("base64");
  const inMeta = html.match(/script-src '(sha256-[A-Za-z0-9+/]+=*)'/)?.[1];
  assert.equal(inMeta, actual, "spusť: node tools/csp-hash.mjs --write");
});
