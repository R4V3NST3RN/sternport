# Rozcestník — lokální verze

Jedna HTML stránka + jeden datový soubor `rozcestnik.json` ve tvé složce.
Aplikace do souboru zapisuje přímo přes File System Access API, žádný server ani databáze.

## Zprovoznění (jednou)

1. Vytvoř složku, např. `~/projects/rozcestnik`, a dej do ní `rozcestnik-local.html`.
2. Ve složce spusť server — zápis do souboru je povolený jen z `localhost` nebo `https`, ne z `file://`:
   ```bash
   cd ~/projects/rozcestnik && python3 -m http.server 8080
   ```
3. Otevři `http://localhost:8080/rozcestnik-local.html` v **Chrome nebo Edge** (Firefox API zatím nemá).
4. V oranžovém proužku klikni **Připojit soubor → Založit nový**, ulož jako `rozcestnik.json` do stejné složky.
5. Chip v pravém horním rohu ukáže `rozcestnik.json` — od té chvíle se každá změna zapisuje na disk.

## Denní provoz

- Spustit server (krok 2) a otevřít adresu. Odkaz na soubor si aplikace pamatuje.
- Po restartu prohlížeče se může objevit **Prohlížeč čeká na potvrzení přístupu** — jedno kliknutí, tak to má API navržené.
- Chip v hlavičce je stavovka: název souboru = uloženo, oranžová = někde je problém.

## Přenos obsahu z verze v Claude

`⋯ → Exportovat data (JSON)` ve staré verzi → zkopírovat → `⋯ → Importovat data (JSON)` tady.

## Co si hlídat

- **Soubor je jediné místo pravdy.** Zálohuj ho — stačí ho mít ve složce pod gitem (`git init`, commit po větších změnách) nebo v synchronizované složce.
- **Nesynchronizované souběžné psaní.** Když otevřeš rozcestník ve dvou oknech, poslední zápis vyhrává. Aplikace si při návratu do okna všimne, že se soubor změnil zvenčí, a načte ho znovu — ale rozepsaná změna v druhém okně se tím může přebít.
- **Přesun souboru** rozváže vazbu. Pak `⋯ → Změnit datový soubor`.
- **Prohlížeč jiný než Chrome/Edge** aplikaci nezablokuje, ale běží jen v paměti — pruh nahoře na to upozorní.

## Klávesy

| Klávesa | Akce |
|---|---|
| `Ctrl+K` nebo `/` | hledání |
| `Enter` v hledání | otevřít první výsledek |
| `N` | nový odkaz |
| `Esc` | zavřít dialog / zrušit hledání |

## Datový formát

```json
{
  "version": 1,
  "pages": [
    { "id": "…", "name": "Hlavní stránka",
      "sections": [
        { "id": "…", "name": "K rozšíření",
          "links": [ { "id": "…", "label": "Laravel", "url": "https://laravel.com" } ] }
      ] }
  ]
}
```

Stejná struktura padne 1:1 do Django modelů `Page → Section → Link`, až budeš chtít verzi na `ravenstern.com`.
