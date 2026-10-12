// Statický server pro testy v prohlížeči: jen soubory, které jdou na Pages, + /__frame pro vložení do rámce.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);
const port = Number(process.argv[2]);
const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/manifest.webmanifest": ["manifest.webmanifest", "application/manifest+json"],
  "/icons/icon-192.png": ["icons/icon-192.png", "image/png"],
  "/icons/icon-512.png": ["icons/icon-512.png", "image/png"],
  "/icons/icon-maskable-512.png": ["icons/icon-maskable-512.png", "image/png"]
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if(url.pathname === "/__frame"){
    const src = url.searchParams.get("src") || "";
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><title>host</title><iframe id="f" src="${src.replace(/[&<>"']/g, "")}" width="800" height="400"></iframe>`);
    return;
  }
  const f = FILES[url.pathname];
  if(!f){ res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": f[1] });
  res.end(await readFile(new URL(f[0], root)));
}).listen(port, "127.0.0.1");
