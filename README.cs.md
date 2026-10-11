# SternPort

Osobní rozcestník odkazů – náhrada záložek prohlížeče v jediném HTML souboru. Odkazy třídíte do podstránek a sekcí a data zůstávají v obyčejném JSON souboru na vašem disku. Žádný server, účet ani sestavování.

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

- Prohlížeč založený na Chromiu (Chrome, Edge). Zápis do souboru používá File System Access API.
- Firefox a Safari aplikaci spustí, ale data drží jen v otevřeném okně (viz Omezení).
- Lokální webový server, stačí Python 3.

## Spuštění

```
git clone https://github.com/R4V3NST3RN/sternport.git
cd sternport
python3 -m http.server 8080 --bind 127.0.0.1
```

Pak otevřete **http://localhost:8080/**.

Proč server a proč právě tahle adresa:

- Zápis do souboru prohlížeč povolí jen v zabezpečeném kontextu. `http://localhost` jím je, otevření přes `file://` ani adresa `0.0.0.0` ne.
- `--bind 127.0.0.1` drží server jen na vašem počítači, nikdo z místní sítě se k němu nepřipojí.
- Nastavení a zapamatovaný datový soubor patří ke konkrétní adrese. `localhost:8080` a `127.0.0.1:8080` jsou pro prohlížeč dvě různé aplikace, používejte proto vždy stejnou adresu.

## Datový soubor

Při prvním spuštění zvolte, kde budou data:

- **Open existing** (Otevřít existující) – načte soubor, který už máte. Jeho obsah nahradí to, co je na obrazovce. Prohlížeč se pak zeptá, jestli do něj aplikace smí zapisovat („Save changes to …?“).
- **Create new** (Založit nový) – vytvoří nový soubor a uloží do něj to, co je na obrazovce.

> ⚠️ Když v dialogu **Create new** (Založit nový) vyberete existující soubor a potvrdíte jeho nahrazení, Chrome ho vyprázdní dřív, než ho aplikace stihne přečíst. Data v něm se ztratí. Pro existující data vždy použijte **Open existing** (Otevřít existující).

Na vyzkoušení si zkopírujte ukázkový soubor a otevřete kopii:

```
cp sternport.example.json sternport.json
```

`sternport.json` je v `.gitignore`, takže vaše data ve složce repa se omylem necommitnou.

Každá změna se do souboru uloží automaticky během chvilky. Soubor je čitelný JSON – můžete ho zálohovat nebo verzovat v gitu. Prohlížeč si pamatuje jen odkaz na soubor (v IndexedDB), ne data.

Po restartu prohlížeče se přístup k souboru potvrzuje jedním kliknutím (proužek s tlačítkem **Connect file** (Připojit soubor)). Chrome může nabídnout trvalé povolení, spravuje se v `chrome://settings/content/filesystem`.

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

- Data zůstávají ve vašem souboru a ve vašem prohlížeči. Aplikace nemá server ani účet.
- **Site icons** (Ikony webů) v Settings (Nastavení) se načítají ze služby Google pro favicony, Google tak vidí domény vašich odkazů. Proto jsou ve výchozím stavu vypnuté. Kromě nich aplikace nic z internetu nenačítá.
- Odkazy se schématy `javascript:`, `data:`, `vbscript:` a `blob:` se nikdy nespustí, zobrazí se jako zablokované. Ostatní schémata (`mailto:`, `vscode://`, `obsidian://` …) fungují.
- Všechny texty z datového souboru se vykreslují jako text, nikdy jako HTML.

## Omezení

- **Firefox a Safari** nemají File System Access API: data žijí jen v okně, ⋯ → Export data (JSON) (Exportovat data (JSON)) → Download (Stáhnout) uloží soubor a ⋯ → Import data (JSON) (Importovat data (JSON)) ho načte zpět.
- **Dvě okna se stejným souborem** se nekoordinují. Používejte jedno okno.
- **Změna souboru zvenčí při otevřeném formuláři:** změna zvenčí má přednost a úprava z formuláře se ztratí.
- **Chybí Zpět (Undo).** Zálohujte exportem, nebo mějte soubor v gitu.
- Přetahování funguje jen myší; z klávesnice změňte pořadí sekcí a podstránek polem Position (Pozice) v jejich dialozích úprav.
- **Create new (Založit nový) nad existujícím souborem** ho vyprázdní (viz Datový soubor).

## Vývoj

- Celá aplikace je v `index.html` – bez sestavování a bez závislostí.
- Testy: `node --test` z kořene repa (Node 20+). Pokrývají čisté funkce (kontrola dat a adres, nastavení, plurály), slovník překladů, zvýrazňování v hledání a ukázková data v `tests/fixtures/`.
- Ruční checklist pro Chrome (přístup k souboru, oprávnění, UI): [tests/MANUAL.md](tests/MANUAL.md) – je v angličtině.

## Licence

MIT – viz [LICENSE](LICENSE).
