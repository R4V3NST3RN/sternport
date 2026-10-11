// Společný kód testů: vytažení částí z index.html. Bez přípony .test, ať ho `node --test` nespouští.
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

/** Vyřízne text mezi dvěma značkami; chybějící značka je chyba, ne tiché přeskočení. */
function between(start, end){
  const m = html.match(new RegExp(`/\\* === ${start} === \\*/([\\s\\S]*?)/\\* === END ${end} === \\*/`));
  if(!m) throw new Error(`Blok ${start} nenalezen v index.html`);
  return m;
}

/** Zdroj bloku PURE (čisté funkce bez DOM a globálního stavu). */
export function pureSource(){
  return between("PURE: data", "PURE")[1];
}

/** Čisté funkce z bloku PURE; names = co vrátit. */
export function loadPure(names){
  return new Function(pureSource() + `\nreturn { ${names.join(", ")} };`)();
}

/** Slovník I18N a kód aplikace bez slovníku a bez komentářů. */
export function loadI18n(){
  const m = between("I18N", "I18N");
  const I18N = new Function(m[1] + "\nreturn I18N;")();
  const code = html.replace(m[0], "")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "");
  return { I18N, code };
}

/** esc() a hi() vytažené z index.html. */
export function loadHi(){
  const escSrc = html.match(/^const esc = .*$/m)[0];
  const hiSrc = html.match(/^function hi\(text, query\)\{[\s\S]*?^\}$/m)[0];
  return new Function(escSrc + "\n" + hiSrc + "\nreturn { esc, hi };")();
}
