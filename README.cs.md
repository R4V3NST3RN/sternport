# SternPort

Osobní rozcestník odkazů – náhrada záložek prohlížeče v jediném HTML souboru. Odkazy třídíte do podstránek a sekcí a data zůstávají v obyčejném JSON souboru na vašem disku. Žádný backend, účet ani sestavování.

**Online:** **https://sternport.ravenstern.com/** – nebo si ho spusťte na vlastním počítači (viz [Spuštění na vlastním počítači](#spuštění-na-vlastním-počítači)).

[English](README.md) · **Česky**

## Co umí

- **Podstránky, sekce, odkazy.** Každá podstránka má výchozí sekci, kam padají nové odkazy, když sekci nevyberete.
- **Hledání** v popiscích i adresách (Ctrl+K nebo `/`, Enter otevře první výsledek).
- **Přetahování** sekcí, podstránek a odkazů myší. Odkaz jde přetáhnout i ven z aplikace, třeba do lišty karet.
- **Import záložek** z Chromu nebo Firefoxu (export do HTML) a **rychlé vložení** (Quick paste) adres ze schránky.
- **Export a import** všech dat jako soubor JSON (záloha).
- **Angličtina a čeština** (výchozí je angličtina, čeština se zapíná v Settings (Nastavení)).
- **Site icons** (Ikony webů), volitelně (ve výchozím stavu vypnuté, viz Soukromí).

## Požadavky

- Prohlížeč založený na Chromiu: Chrome nebo Edge (Edge je součástí Windows 10 a 11). Zápis do souboru používá File System Access API.
- Firefox a Safari aplikaci spustí, ale data drží jen v otevřeném okně (viz Omezení).
- Jen pro spuštění na vlastním počítači: lokální webový server, stačí Python 3.

## Online

1. Otevřete **https://sternport.ravenstern.com/** v Chromu nebo v Edgi.
2. Volitelně ho nainstalujte jako aplikaci – ikonou instalace vpravo v adresním řádku nebo z menu prohlížeče. Aplikace se pak otevírá ve vlastním okně a prohlížeč si trvale pamatuje přístup k datovému souboru, takže ho po restartu nepotvrzujete.
3. Zvolte datový soubor (viz [Datový soubor](#datový-soubor)).

Dobré vědět:

- K otevření aplikace potřebujete internet. Datový soubor zůstává na vašem disku a nikam se neposílá (jen ikony webů, pokud je zapnete, posílají Googlu domény odkazů – viz Soukromí a bezpečnost).
- Online je vždy jen poslední verze. Starší verze najdete na stránce [Releases](https://github.com/R4V3NST3RN/sternport/releases).
- Pro prohlížeč je každá adresa a každý prohlížeč samostatná aplikace. Online verze, lokální kopie, Chrome i Edge si pamatují vlastní nastavení a datový soubor. Stejný datový soubor můžete připojit ve všech.

## Spuštění na vlastním počítači

Stáhněte `sternport.zip` z [posledního vydání](https://github.com/R4V3NST3RN/sternport/releases/latest) a rozbalte ho (vytvoří složku `sternport`), nebo si repo naklonujte. Pak v té složce spusťte lokální server:

```
cd sternport        # po rozbalení ZIPu
# nebo: git clone https://github.com/R4V3NST3RN/sternport.git && cd sternport
python3 -m http.server 8080 --bind 127.0.0.1
```

Pak otevřete **http://localhost:8080/**.

Proč server a proč právě tahle adresa:

- Zápis do souboru prohlížeč povolí jen v zabezpečeném kontextu. `http://localhost` jím je, otevření přes `file://` ani adresa `0.0.0.0` ne.
- `--bind 127.0.0.1` drží server jen na vašem počítači, nikdo z místní sítě se k němu nepřipojí.
- Nastavení a zapamatovaný datový soubor patří ke konkrétní adrese. `localhost:8080` a `127.0.0.1:8080` jsou pro prohlížeč dvě různé aplikace, používejte proto vždy stejnou adresu.
- Server zpřístupní prohlížeči každý soubor ve složce. Datový soubor proto mějte jinde (třeba v Dokumentech), ne ve složce aplikace.

## Datový soubor

Při prvním spuštění zvolte, kde budou data:

- **Open existing** (Otevřít existující) – načte soubor, který už máte. Jeho obsah nahradí to, co je na obrazovce. Prohlížeč se pak zeptá, jestli do něj aplikace smí zapisovat („Save changes to …?“).
- **Create new** (Založit nový) – vytvoří nový soubor a uloží do něj to, co je na obrazovce.

> ⚠️ Když v dialogu **Create new** (Založit nový) vyberete existující soubor a potvrdíte jeho nahrazení, Chrome ho vyprázdní dřív, než ho aplikace stihne přečíst. Data v něm se ztratí. Pro existující data vždy použijte **Open existing** (Otevřít existující).

Na vyzkoušení si zkopírujte ukázkový soubor mimo složku aplikace a otevřete kopii:

```
cp sternport.example.json ~/Documents/sternport.json
```

Každá změna se do souboru uloží automaticky během chvilky. Soubor je čitelný JSON – můžete ho zálohovat nebo verzovat v gitu. Prohlížeč si pamatuje jen odkaz na soubor (v IndexedDB), ne data.

Po restartu prohlížeče se přístup k souboru potvrzuje jedním kliknutím (proužek s tlačítkem **Connect file** (Připojit soubor)). Nainstalovaná aplikace si přístup pamatuje trvale (viz [Online](#online)). V prohlížeči může trvalé povolení nabídnout i Chrome, spravuje se v `chrome://settings/content/filesystem`.

### Stavy souboru

Když do souboru nejde bezpečně zapisovat, aplikace úpravy zablokuje a v proužku nahoře vysvětlí proč. Hledání a otevírání odkazů funguje dál.

| Štítek v hlavičce | Co se stalo | Co udělat |
|---|---|---|
| Awaiting permission (Čeká na potvrzení) | Prohlížeč po restartu potřebuje potvrdit přístup. | Klikněte na **Connect file** (Připojit soubor). |
| Read only (Jen pro čtení) | Prohlížeč nepovolil zápis. | Klikněte na **Allow writing** (Povolit zápis). |
| Read failed (Čtení selhalo) + **Try again** (Zkusit znovu) | Soubor nejde přečíst (práva, jiný program do něj právě zapisuje). Zápis stojí. | Odstraňte příčinu a klikněte na **Try again** (Zkusit znovu), nebo se jen vraťte do okna. |
| Read failed (Čtení selhalo) + „can't be used“ (nejde použít) | Soubor chybí (přesunut, přejmenován, smazán) nebo je nepoužitelný (není JSON, nejsou to data SternPortu, je z jiné verze, nemá žádné podstránky). Aplikace se odpojí, nic nezapíše a soubor **nikdy znovu nevytvoří**. | **Connect file** (Připojit soubor) → Open existing (Otevřít existující; nové umístění), nebo Create new (Založit nový) a uložit to, co je na obrazovce. |
| Writing paused (Zápis pozastaven) | Soubor se změnil zvenčí a není platný. Nic se nezapisuje. | Opravte soubor a připojte ho znovu (**Connect file** (Připojit soubor)). |
| Write failed (Zápis selhal) | Zápis do souboru selhal z jiného důvodu (zobrazí se hláška). Úpravy dál jdou, změny čekají v okně. | Zkontrolujte oprávnění souboru, další změna zkusí zápis znovu. |
| Not connected (Nepřipojeno) / Memory only (Jen v paměti) | Žádný soubor, změny žijí jen v tomto okně. | Připojte soubor, nebo data exportujte (⋯ → Export data (JSON) (Exportovat data (JSON))). |

Změny provedené mimo aplikaci (jiné okno, editor, git) mají přednost: aplikace soubor znovu načte, když se vrátíte do okna.

### Formát dat

```json
{
  "version": 1,
  "pages": [
    {
      "id": "home",
      "name": "Home",
      "sections": [
        {
          "id": "unsorted",
          "name": "Unsorted",
          "inbox": true,
          "links": [
            { "id": "l1", "label": "Example", "url": "https://example.com" }
          ]
        }
      ]
    }
  ]
}
```

- První podstránka je hlavní. Výchozí sekci podstránky označuje `"inbox": true`.
- Id smí obsahovat písmena, číslice, `_` a `-` (nejvýš 64 znaků).
- Při načtení aplikace data zkontroluje a opraví (například neplatná nebo duplicitní id) a oznámí, co opravila. Pole mimo tento formát vynechá, takže při dalším uložení ze souboru zmizí.
- Soubor s jiným číslem `version` aplikace odmítne a nezmění.

## Ovládání

| Klávesa | Akce |
|---|---|
| Ctrl+K (na Macu ⌘K) | hledání, funguje všude |
| `/` | hledání, mimo textová pole |
| Enter (v hledání) | otevře první výsledek |
| Esc (v hledání) | vymaže hledání |
| N | nový odkaz, mimo textová pole |
| Esc (v dialogu) | zavře dialog |

Další akce jsou v menu **⋯**:

- Quick paste from the clipboard (Rychlé vložení ze schránky)
- Import browser bookmarks (HTML) (Importovat záložky prohlížeče (HTML))
- Bookmarklet “Add current page” (Bookmarklet „Přidat aktuální stránku“)
- Edit this page (name, order) (Upravit tuto podstránku (název, pořadí))
- Delete this page (Smazat tuto podstránku)
- Change data file (Změnit datový soubor)
- Disconnect data file (Odpojit datový soubor)
- Export data (JSON) (Exportovat data (JSON))
- Import data (JSON) (Importovat data (JSON))
- Settings… (Nastavení…)

### Import záložek

Záložky nejdřív exportujte – Chrome: Správce záložek → ⋮ → Exportovat záložky; Firefox: Knihovna → Import a zálohy → Exportovat do HTML. Pak v SternPortu zvolte ⋯ → Import browser bookmarks (HTML) (Importovat záložky prohlížeče (HTML)). Složky nejvyšší úrovně se stanou podstránkami, nebo vše přijde na aktuální podstránku a složky se stanou sekcemi. Importují se jen odkazy http, https, ftp a mailto a odkaz, který už v téže sekci je, se přeskočí. Kořenové složky prohlížeče (např. Bookmarks bar) se nepřevádějí na podstránky ani sekce, jejich přímé odkazy jdou do výchozí sekce aktuální podstránky.

## Soukromí a bezpečnost

- Data zůstávají ve vašem souboru a ve vašem prohlížeči. Aplikace nemá backend ani účet.
- **Site icons** (Ikony webů) v Settings (Nastavení) se načítají ze služby Google pro favicony, Google tak vidí domény vašich odkazů. Proto jsou ve výchozím stavu vypnuté. Kromě nich aplikace nic z internetu nenačítá.
- Odkazy se schématy `javascript:`, `data:`, `vbscript:` a `blob:` se nikdy nespustí, zobrazí se jako zablokované. Ostatní schémata (`mailto:`, `vscode://`, `obsidian://` …) fungují.
- Všechny texty z datového souboru se vykreslují jako text, nikdy jako HTML.
- Online verze je statická stránka na GitHub Pages. Jako u každého webu GitHub vidí požadavky na stránku (IP adresu, prohlížeč). Aplikace nepoužívá cookies ani analytiku.
- Content Security Policy dovolí stránce spustit jen vlastní skript a nic dalšího z internetu nenačíst, kromě ikon webů, když jsou zapnuté.
- V rámci cizí stránky se aplikace nespustí; místo toho ukáže odkaz, kterým ji otevřete přímo.

## Omezení

- **Firefox a Safari** nemají File System Access API: data žijí jen v okně, ⋯ → Export data (JSON) (Exportovat data (JSON)) → Download (Stáhnout) uloží soubor a ⋯ → Import data (JSON) (Importovat data (JSON)) ho načte zpět.
- **Dvě okna se stejným souborem** se nekoordinují. Používejte jedno okno.
- **Změna souboru zvenčí při otevřeném formuláři:** změna zvenčí má přednost a úprava z formuláře se ztratí.
- **Chybí Zpět (Undo).** Zálohujte exportem, nebo mějte soubor v gitu.
- Přetahování funguje jen myší; z klávesnice změňte pořadí sekcí a podstránek polem Position (Pozice) v jejich dialozích úprav.
- **Create new (Založit nový) nad existujícím souborem** ho vyprázdní (viz Datový soubor).

## Vývoj

- Aplikace je `index.html`. `manifest.webmanifest` a `icons/` jsou potřeba jen pro instalaci jako aplikace. Bez sestavování a bez závislostí za běhu.
- Po každé změně skriptu v `index.html` aktualizujte jeho hash v Content Security Policy: `node tools/csp-hash.mjs --write`. Bez toho prohlížeč aplikaci nespustí a testy selžou.
- Testy: `node --test` z kořene repa (Node 20+), bez závislostí. Pokrývají čisté funkce (kontrola dat a adres, nastavení, plurály), slovník překladů, zvýrazňování v hledání, ukázková data v `tests/fixtures/` a hash CSP.
- Testy v prohlížeči (pojistka proti rámci, CSP, manifest): `tools/test-browser.sh`. Používají Playwright z `tests/browser/` (nainstaluje se při prvním spuštění) s nainstalovaným Chromem, jedním workerem a limitem paměti 2 GB (Linux se systemd).
- Ruční checklist pro Chrome (přístup k souboru, oprávnění, UI, online verze): [tests/MANUAL.md](tests/MANUAL.md) – je v angličtině.
- Vydání: `tools/release.sh vX.Y.Z [--dry-run]` z čistého pracovního stromu s pushnutým anotovaným tagem. Zpráva tagu se stane textem vydání. Skript připojí `sternport.zip` a vydání publikuje. Publikování nasadí aplikaci na GitHub Pages.

## Licence

MIT – viz [LICENSE](LICENSE).
