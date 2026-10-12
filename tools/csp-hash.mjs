#!/usr/bin/env node
// Přepočítá sha256 jediného inline <script> v index.html a porovná ho s hashem v CSP <meta>.
//   node tools/csp-hash.mjs          vypíše hash; nesoulad → exit 1
//   node tools/csp-hash.mjs --write  zapíše nový hash do <meta>
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const file = new URL("../index.html", import.meta.url);
const html = readFileSync(file, "utf8");

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if(scripts.length !== 1 || (html.match(/<script\b/g) || []).length !== 1){
  console.error(`csp-hash: čekám právě jeden <script> bez atributů, nalezeno ${scripts.length}`);
  process.exit(2);
}
// prohlížeč hashuje text skriptu po normalizaci konců řádků (CRLF/CR → LF)
const source = scripts[0][1].replace(/\r\n?/g, "\n");
const hash = "sha256-" + createHash("sha256").update(source, "utf8").digest("base64");

const META_RE = /(<meta http-equiv="Content-Security-Policy" content="[^"]*script-src ')(sha256-[A-Za-z0-9+/]+=*)(')/;
const m = html.match(META_RE);
if(!m){ console.error("csp-hash: v index.html chybí CSP <meta> se script-src 'sha256-…'"); process.exit(2); }

if(process.argv.includes("--write")){
  if(m[2] !== hash) writeFileSync(file, html.replace(META_RE, `$1${hash}$3`));
  console.log(m[2] === hash ? `beze změny: ${hash}` : `zapsáno: ${hash} (bylo ${m[2]})`);
}else{
  console.log(hash);
  if(m[2] !== hash){ console.error(`nesoulad: v <meta> je ${m[2]} — spusť node tools/csp-hash.mjs --write`); process.exit(1); }
}
