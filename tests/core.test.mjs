// Čisté funkce z bloku PURE v index.html (validace dat, URL, nastavení, plurály, format).
import { test } from "node:test";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { pureSource, loadPure } from "./helpers.mjs";

const block = pureSource();
for(const bad of ["document", "window", "state", "localStorage", "handle"]){
  if(new RegExp(`\\b${bad}\\b`).test(block)) console.warn(`VAROVÁNÍ: blok PURE obsahuje '${bad}'`);
}
const { isAllowedUrl, normalizeUrl, normalizeData, safeHref, normalizeSettings, DEFAULT_SETTINGS,
        resolveLang, pluralCategory, format, exportFileName } =
  loadPure(["isAllowedUrl", "normalizeUrl", "normalizeData", "safeHref", "normalizeSettings", "DEFAULT_SETTINGS",
            "resolveLang", "pluralCategory", "format", "exportFileName"]);

const show = v => typeof v === "string" ? JSON.stringify(v) : (v === undefined ? "undefined" : JSON.stringify(v));
/** Jedna kontrola = jeden test; got slouží jen k výpisu při chybě. */
function row(fn, input, got, ok){
  test(`${fn} | ${show(input)}`, () => assert.ok(ok, `${fn}: ${show(input)} → ${show(got)}`));
}

// ── isAllowedUrl
for(const v of ["https://a.cz", "mailto:a@b.cz", "vscode://file/x"])
  row("isAllowedUrl", v, isAllowedUrl(v), isAllowedUrl(v) === true);
for(const v of ["javascript:alert(1)", "JavaScript:alert(1)", "  javascript:alert(1)", "java\tscript:alert(1)",
                "javascript://%0aalert(1)", "data:text/html,x", "vbscript:x", "blob:https://a.cz/x", "", 42])
  row("isAllowedUrl", v, isAllowedUrl(v), isAllowedUrl(v) === false);

// ── normalizeUrl
for(const [inp, exp] of [["example.com", "https://example.com"], ["localhost:3000", "https://localhost:3000"],
    ["javascript:alert(1)", null], ["javascript://%0aalert(1)", null], ["mailto:a@b.cz", "mailto:a@b.cz"],
    ["  https://a.cz/x  ", "https://a.cz/x"]])
  row("normalizeUrl", inp, normalizeUrl(inp), normalizeUrl(inp) === exp);

// ── safeHref
row("safeHref", "javascript:alert(1)", safeHref("javascript:alert(1)"), safeHref("javascript:alert(1)") === null);
row("safeHref", "https://a.cz", safeHref("https://a.cz"), safeHref("https://a.cz") === "https://a.cz");

// ── normalizeData
const valid = { version:1, pages:[
  { id:"home", name:"Hlavní stránka", sections:[
    { id:"s1", name:"Inbox", inbox:true, links:[{ id:"l1", label:"Laravel", url:"https://laravel.com" }] },
    { id:"s2", name:"Práce", links:[{ id:"l2", label:"Mail", url:"mailto:a@b.cz" }] } ] },
  { id:"p2", name:"Druhá", sections:[] } ] };
{
  const r = normalizeData(valid);
  row("normalizeData", "platný soubor", r.ok && r.notes, r.ok && isDeepStrictEqual(r.data, valid)
      && Object.values(r.notes).every(n => n === 0));
}
const pkg = { name:"x", version:"1.0.0", scripts:{ test:"jest" }, dependencies:{} };
for(const [name, inp, code] of [["package.json", pkg, "notSternport"],
    ["version 2", { version:2, pages:[{ id:"a", name:"A", sections:[] }] }, "otherVersion"],
    ["pages:[]", { version:1, pages:[] }, "noPages"], ["[]", [], "notSternport"], ["null", null, "notSternport"],
    ["{}", {}, "notSternport"], ["\"text\"", "text", "notSternport"],
    ["bez version", { pages:[{ id:"a", name:"A", sections:[] }] }, "notSternport"]]){
  const r = normalizeData(inp);
  row("normalizeData", name, r.ok ? "ok" : r.reason, r.ok === false && r.reason === code);
}
{
  const r = normalizeData({ version:2, pages:[] });
  row("normalizeData", "version 2 → kód", r.reason, r.reason === "otherVersion");
}
const evilId = `"><img src=x onerror=alert(1)>`;
{
  const r = normalizeData({ version:1, pages:[{ id:evilId, name:"A", sections:[
    { id:"dup", name:"S", links:[{ id:"dup", label:"x", url:"https://a.cz" }, { id:"", label:"y", url:"https://b.cz" }] } ] }] });
  const ids = [r.data.pages[0].id, r.data.pages[0].sections[0].id, ...r.data.pages[0].sections[0].links.map(l => l.id)];
  const okIds = ids.every(i => /^[A-Za-z0-9_-]{1,64}$/.test(i)) && new Set(ids).size === ids.length;
  row("normalizeData", "zlé id, duplicitní id, prázdné id", { ids, notes:r.notes },
      r.ok && okIds && r.data.pages[0].sections[0].id === "dup" && r.notes.ids === 3);
}
{
  const r = normalizeData({ version:1, extra:1, pages:[{ id:"a", name:"A", color:"red",
    sections:[{ id:"s", name:"S", collapsed:true, links:[{ id:"l", label:"L", url:"https://a.cz", icon:"data:x", added:1 }] }] }] });
  row("normalizeData", "neznámá pole", r.data, r.ok && isDeepStrictEqual(r.data, { version:1, pages:[{ id:"a", name:"A",
    sections:[{ id:"s", name:"S", links:[{ id:"l", label:"L", url:"https://a.cz" }] }] }] }));
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"A", sections:[
    { id:"s0", name:"Práce", links:[] }, { id:"s1", name:"K rozšíření", links:[] }, { id:"s2", name:"K rozšíření", links:[] } ] }] });
  const flags = r.data.pages[0].sections.map(s => s.inbox === true);
  row("normalizeData", "migrace „K rozšíření“", flags, isDeepStrictEqual(flags, [false, true, false]) && r.notes.inbox === 0);
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"A", sections:[
    { id:"s0", name:"X", inbox:true, links:[] }, { id:"s1", name:"Y", inbox:true, links:[] }, { id:"s2", name:"K rozšíření", links:[] } ] }] });
  const flags = r.data.pages[0].sections.map(s => s.inbox === true);
  row("normalizeData", "dva příznaky → jeden", flags, isDeepStrictEqual(flags, [true, false, false]) && r.notes.inbox === 1);
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"A", sections:[{ id:"s", name:"S", inbox:"yes", links:[] }] }] });
  row("normalizeData", "inbox:\"yes\" zahozen", r.data.pages[0].sections[0], !("inbox" in r.data.pages[0].sections[0]));
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"A", sections:[{ id:"s", name:"S",
    links:[{ id:"l", label:"Zlo", url:"javascript:alert(1)" }] }] }] });
  row("normalizeData", "javascript: url zůstane", r.data.pages[0].sections[0].links[0].url,
      r.ok && r.data.pages[0].sections[0].links[0].url === "javascript:alert(1)");
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"", sections:[{ id:"s", name:42,
    links:[{ id:"l", url:"https://a.cz" }, { id:"m", label:"bez url" }, null] }] }, 7] }, { untitled:"Bez názvu" });
  const s = r.data.pages[0].sections[0];
  row("normalizeData", "výchozí názvy {untitled:cs}, odkaz bez url, neobjekty", { names:[r.data.pages[0].name, s.name, s.links[0].label],
      count:s.links.length, notes:r.notes },
      r.data.pages[0].name === "Bez názvu" && s.name === "Bez názvu" && s.links[0].label === "https://a.cz"
      && s.links.length === 1 && r.notes.dropped === 3 && r.notes.names === 3);
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"", sections:[{ id:"s", name:"", links:[{ id:"l", label:"", url:"" }] }] }] });
  const s = r.data.pages[0].sections[0];
  const names = [r.data.pages[0].name, s.name, s.links[0].label];
  row("normalizeData", "výchozí názvy bez parametru", names, isDeepStrictEqual(names, ["Untitled", "Untitled", "Untitled"]));
}
{
  const r = normalizeData({ version:1, pages:[{ id:"a", name:"A" }] });
  row("normalizeData", "chybějící sections → []", r.data.pages[0], isDeepStrictEqual(r.data.pages[0].sections, []));
}

// ── idempotence
const messy = { version:1, junk:true, pages:[{ id:evilId, name:"", sections:[
  { id:"dup", name:"K rozšíření", links:[{ id:"dup", url:"javascript:alert(1)" }, { id:"x", label:"bez url" }] },
  { id:"s9", name:"B", inbox:true, links:[] }, { id:"s8", name:"C", inbox:true, links:[] } ] }] };
for(const [name, inp] of [["platný", valid], ["neuklizený", messy]]){
  const a = normalizeData(inp), b = normalizeData(a.data);
  row("idempotence", name, b.notes, isDeepStrictEqual(a.data, b.data) && Object.values(b.notes).every(n => n === 0));
}

// ── normalizeSettings
row("DEFAULT_SETTINGS", "konstanta", DEFAULT_SETTINGS,
    isDeepStrictEqual({ ...DEFAULT_SETTINGS }, { favicons:false, lang:null }) && Object.isFrozen(DEFAULT_SETTINGS));
const D = { favicons:false, lang:null };
for(const [name, inp, exp] of [
    ["undefined", undefined, D], ["null", null, D], ["[]", [], D], ["\"x\"", "x", D],
    ["{favicons:\"true\"}", { favicons:"true" }, D],
    ["{favicons:true}", { favicons:true }, { favicons:true, lang:null }],
    ["{lang:\"de\"}", { lang:"de" }, D],
    ["{lang:\"en\"}", { lang:"en" }, { favicons:false, lang:"en" }],
    ["{lang:null, extra:1}", { lang:null, extra:1 }, D]]){
  const got = normalizeSettings(inp);
  row("normalizeSettings", name, got, isDeepStrictEqual(got, exp) && got !== DEFAULT_SETTINGS);
}

// ── resolveLang
for(const [inp, exp] of [[null, "en"], [undefined, "en"], ["en", "en"], ["cs", "cs"], ["de", "en"]])
  row("resolveLang", inp, resolveLang(inp), resolveLang(inp) === exp);

// ── pluralCategory
for(const [l, n, exp] of [["cs",0,"other"], ["cs",1,"one"], ["cs",2,"few"], ["cs",4,"few"], ["cs",5,"other"],
    ["cs",21,"other"], ["cs",1.5,"other"], ["en",0,"other"], ["en",1,"one"], ["en",2,"other"]])
  row("pluralCategory", `${l} ${n}`, pluralCategory(l, n), pluralCategory(l, n) === exp);

// ── format
for(const [name, tpl, params, exp] of [
    ["zástupné hodnoty", "Saved to “{page} › {section}”", { page:"Home", section:"Docs" }, "Saved to “Home › Docs”"],
    ["číslo a opakování", "{n} of {n}", { n:3 }, "3 of 3"],
    ["chybějící parametr", "File {name} — {reason}", { name:"a.json" }, "File a.json — {reason}"],
    ["bez params", "Hi {x}", undefined, "Hi {x}"],
    ["text bez zástupných", "Settings saved", { x:1 }, "Settings saved"],
    ["0 a prázdný řetězec", "[{a}][{b}]", { a:0, b:"" }, "[0][]"]]){
  const got = format(tpl, params);
  row("format", name, got, got === exp);
}

// ── exportFileName (místní datum, nuly na začátku)
for(const [d, exp] of [[new Date(2026, 9, 5), "sternport-2026-10-05.json"],
    [new Date(2026, 0, 31, 23, 59), "sternport-2026-01-31.json"]])
  row("exportFileName", d.toString(), exportFileName(d), exportFileName(d) === exp);
