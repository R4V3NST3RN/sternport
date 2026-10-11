// Fixtures projdou stejnou cestou jako při načtení souboru v aplikaci: JSON.parse + normalizeData.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadPure } from "./helpers.mjs";

const { normalizeData, safeHref } = loadPure(["normalizeData", "safeHref"]);
const text = name => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
const load = name => normalizeData(JSON.parse(text(name)));

test("broken.json: JSON.parse selže", () => {
  assert.throws(() => JSON.parse(text("broken.json")), SyntaxError);
});

test("empty-pages.json: odmítnuto, noPages", () => {
  assert.deepEqual(load("empty-pages.json"), { ok:false, reason:"noPages" });
});

test("v2.json: odmítnuto, otherVersion", () => {
  assert.deepEqual(load("v2.json"), { ok:false, reason:"otherVersion" });
});

test("foreign.json: odmítnuto, notSternport", () => {
  assert.deepEqual(load("foreign.json"), { ok:false, reason:"notSternport" });
});

test("evil.json: načte se s opravami, nebezpečné URL zůstanou, ale safeHref je zablokuje, id jsou unikátní", () => {
  const r = load("evil.json");
  assert.equal(r.ok, true);
  assert.ok(Object.values(r.notes).some(n => n > 0), "notes nesmí být prázdné");
  const links = r.data.pages.flatMap(p => p.sections.flatMap(s => s.links));
  for(const label of ["javascript: alert", "javascript:// varianta", "data: HTML", "vbscript:"]){
    const l = links.find(x => x.label === label);
    assert.ok(l, `odkaz „${label}“ zůstal v datech`);
    assert.equal(safeHref(l.url), null, `${label}: safeHref musí vrátit null`);
  }
  const ids = r.data.pages.flatMap(p => [p.id, ...p.sections.flatMap(s => [s.id, ...s.links.map(l => l.id)])]);
  assert.equal(new Set(ids).size, ids.length, "id musí být unikátní");
  assert.ok(ids.every(i => /^[A-Za-z0-9_-]{1,64}$/.test(i)), "id musí být platná");
});

test("migrate.json: sekce „K rozšíření“ dostane inbox:true", () => {
  const r = load("migrate.json");
  assert.equal(r.ok, true);
  const s = r.data.pages.flatMap(p => p.sections).find(x => x.name === "K rozšíření");
  assert.equal(s.inbox, true);
});
