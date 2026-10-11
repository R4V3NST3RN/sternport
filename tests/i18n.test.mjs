// Statická kontrola slovníku I18N v index.html (en/cs): klíče, plurály, zástupné, použití v kódu.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadI18n } from "./helpers.mjs";

const { I18N, code } = loadI18n();
const { en, cs } = I18N;
const enKeys = Object.keys(en), csKeys = Object.keys(cs);
const plural = enKeys.filter(k => typeof en[k] === "object");

test("en a cs mají stejné klíče", () => {
  const onlyEn = enKeys.filter(k => !(k in cs)), onlyCs = csKeys.filter(k => !(k in en));
  assert.deepEqual({ onlyEn, onlyCs }, { onlyEn:[], onlyCs:[] });
});

test("plurálové klíče mají správné tvary (en one/other, cs one/few/other)", () => {
  const problems = [];
  for(const k of plural){
    const e = Object.keys(en[k]).sort().join("/"), c = cs[k] && typeof cs[k] === "object" ? Object.keys(cs[k]).sort().join("/") : "(není plurál)";
    if(e !== "one/other") problems.push(`${k}: en má tvary ${e}, čekám one/other`);
    if(c !== "few/one/other") problems.push(`${k}: cs má tvary ${c}, čekám one/few/other`);
  }
  for(const k of csKeys) if(typeof cs[k] === "object" && typeof en[k] !== "object") problems.push(`${k}: plurál jen v cs`);
  assert.deepEqual(problems, []);
});

test("zástupné {x} jsou v en a cs shodné a plurály obsahují {n}", () => {
  const ph = v => [...new Set((typeof v === "object" ? Object.values(v).join(" ") : v).match(/\{\w+\}/g) || [])].sort().join(",");
  const problems = [];
  for(const k of enKeys){
    if(!(k in cs)) continue;
    if(ph(en[k]) !== ph(cs[k])) problems.push(`${k}: zástupné en [${ph(en[k])}] ≠ cs [${ph(cs[k])}]`);
    if(typeof en[k] === "object") for(const lang of ["en","cs"]) for(const [f, s] of Object.entries(I18N[lang][k]))
      if(!s.includes("{n}")) problems.push(`${k} ${lang}.${f}: plurálový tvar bez {n}`);
  }
  assert.deepEqual(problems, []);
});

// klíče použité v kódu → způsob použití
const used = new Map();
const add = (k, how) => { if(!used.has(k)) used.set(k, new Set()); used.get(k).add(how); };
const patterns = [
  [/\bt\(\s*"([^"]+)"(?!\s*\+)/g, "t"], [/\btn\(\s*"([^"]+)"/g, "tn"], [/\btref\(\s*"([^"]+)"(?!\s*\+)/g, "tref"],
  [/\bsetChip\(\s*"([^"]+)"/g, "setChip"], [/\bbanner(?:Connect)?\(\s*"([^"]+)"/g, "banner"],
  [/\b(?:labelKey|hintKey):\s*"([^"]+)"/g, "SETTINGS_FIELDS"], [/data-i18n(?:-[a-z-]+)?="([^"]+)"/g, "data-i18n"],
  [/\bt\([^()"]*\?\s*"([^"]+)"\s*:\s*"[^"]+"\s*\)/g, "t(?:)"], [/\bt\([^()"]*\?\s*"[^"]+"\s*:\s*"([^"]+)"\s*\)/g, "t(?:)"]
];
for(const [re, how] of patterns) for(const x of code.matchAll(re)) add(x[1], how);

test("všechny literálové klíče z kódu jsou ve slovníku", () => {
  assert.deepEqual([...used.keys()].filter(k => !(k in en)), []);
});

test("plurály se volají jen přes tn() a tn() jen na plurály", () => {
  const problems = [];
  for(const [k, hows] of used){
    if(!(k in en)) continue;
    if(hows.has("tn") && typeof en[k] !== "object") problems.push(`${k}: volán přes tn(), ale není plurál`);
    for(const h of hows) if(h !== "tn" && typeof en[k] === "object") problems.push(`${k}: plurál volaný přes ${h}`);
  }
  assert.deepEqual(problems, []);
});

// dynamické klíče
const dyn = [...code.matchAll(/\b(?:t|tref)\(\s*"([\w.]+)"\s*\+\s*([^,)]+)/g)].map(x => ({ prefix:x[1], expr:x[2].trim() }));
const prefixes = [...new Set(dyn.map(d => d.prefix))];

test("dynamické klíče reason.* pokrývají všechny kódy z kódu", () => {
  const codes = [...new Set([...code.matchAll(/\breason:"(\w+)"/g)].map(x => x[1]))];
  const family = enKeys.filter(k => k.startsWith("reason.")).map(k => k.slice("reason.".length));
  assert.deepEqual({ chybi:codes.filter(c => !family.includes(c)), navic:family.filter(c => !codes.includes(c)) },
                   { chybi:[], navic:[] });
  const unknown = prefixes.filter(p => p !== "reason.");
  if(unknown.length) console.warn(`Neznámá rodina dynamických klíčů — ověřit ručně: ${unknown.join(", ")}`);
});

test("každý klíč slovníku je použitý", () => {
  assert.deepEqual(enKeys.filter(k => !used.has(k) && !prefixes.some(p => k.startsWith(p))), []);
});
