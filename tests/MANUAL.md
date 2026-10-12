# Manual test checklist

The automated tests (`node --test`) cover the pure functions. `tools/test-browser.sh` covers the frame guard, the CSP and the manifest in a real browser (Playwright with your installed Chrome). This checklist covers what only a real browser can show by hand: the File System Access API, permission prompts, the data file on disk and the UI. Run it in Chrome before every release.

## Setup

1. Start the server in the repo folder and open **http://localhost:8080/**:
   ```
   python3 -m http.server 8080 --bind 127.0.0.1
   ```
2. Use a test folder in your home directory, e.g. `~/sternport-test`. Chrome's file picker may not see `/tmp`.
3. Prepare test files there (the fixtures are copied so the app never writes into the repo):
   ```
   mkdir -p ~/sternport-test
   cp sternport.example.json ~/sternport-test/data.json
   cp ~/sternport-test/data.json ~/sternport-test/data.bak.json
   cp tests/fixtures/*.json ~/sternport-test/
   ```
4. Open DevTools → Console and set the filter to `-gstatic` (hides 404s from site icons, if they are on).
5. After every change to `index.html`, hard-reload with **Ctrl+Shift+R**.

**Clean browser session** (needed for permission tests): remove `localhost:8080` at `chrome://settings/content/filesystem`, close all Chrome windows and check that `pgrep -x chrome` prints nothing. Chrome remembers a granted or denied permission until the browser is closed.

Below, `data.json` means `~/sternport-test/data.json`.

## 1. Start

- [ ] After a hard reload, the console shows no errors.
- [ ] The browser tab shows the SternPort icon and the console has no `/favicon.ico` 404.

## 2. Connecting a file

- [ ] ⋯ → Change data file → **Open existing** → `data.json`. Chrome asks "Save changes to data.json?" **right after** the file is picked (only if writing isn't allowed yet in this browser session). Choose **Save changes**: the data loads, the header label shows `data.json`, no banner.
- [ ] Open existing → `broken.json`: an error toast "File broken.json can't be used — the file is not valid JSON. It was left unchanged." stays for about 7 s. The previously connected file stays connected.
- [ ] Open existing → `empty-pages.json`, `v2.json`, `foreign.json`: each is refused with the same kind of error toast and its reason ("the file contains no pages" / "the file is from a different version of SternPort" / "the file doesn't contain SternPort data").
- [ ] Open existing → `evil.json`: loads with the toast "Loaded from evil.json · fixed — 2 new IDs" (about 2 s). Page, section and link names show as plain text (no HTML runs). The `javascript:`, `data:` and `vbscript:` links are marked "blocked URL" and do nothing on click.
- [ ] Open existing → `migrate.json`: loads with the toast "Loaded from migrate.json" and no "fixed" note. On the page "Druhá", the section "K rozšíření" is the default section: **+ Link** without choosing a section shows "Added to “Druhá › K rozšíření”". (This writes into the copy of the fixture; delete the link afterwards.)
- [ ] Reconnect `data.json` before continuing.

## 3. Read-only file (no write permission)

Needs a clean browser session.

- [ ] Open existing → `data.json` → in Chrome's prompt choose **Cancel**. Label **Read only**, banner "…is open read only — the browser hasn't allowed writing. Editing is blocked." with **Allow writing**.
- [ ] Editing is blocked (see section 7).
- [ ] **Allow writing** → **Save changes**: the banner disappears, buttons are active. Add a link labelled `Write test` and check it is in `data.json` (prints `1`):
  ```
  grep -c "Write test" ~/sternport-test/data.json
  ```

## 4. Reconnect after a browser restart

Needs a clean browser session. Open the app with `data.json` remembered.

- [ ] Banner "The browser needs your permission to access data.json again. Editing is blocked until then." with **Connect file**, label **Awaiting permission**, buttons dimmed.
- [ ] **Connect file** → deny: the "Where should the data be saved?" dialog opens. Close it with Esc: the banner is still there. Deny only once – after repeated denials Chrome stops asking for a while.
- [ ] Double-click **Connect file**: only one prompt appears. Allow: the data loads and the label shows `data.json`.
- [ ] Missing file: close Chrome, `mv ~/sternport-test/data.json ~/sternport-test/data-x.json`, open the app, **Connect file**, allow. Banner "File data.json can't be used — the file no longer exists (moved, renamed or deleted)…", label **Read failed**. No endless "Couldn't reconnect the file — try again". The banner's button opens the connect dialog. Rename the file back.

## 5. The file disappears while the app runs

- [ ] `mv ~/sternport-test/data.json ~/sternport-test/data-x.json`, then click back into the app. Banner "…can't be used — the file no longer exists…", label **Read failed**, buttons **active** (no file, editing in memory), no "will try again" toast.
- [ ] Add a link. `ls ~/sternport-test/` shows **no** `data.json` – the app must never recreate it.
- [ ] Without leaving the window: run `sleep 15; mv ~/sternport-test/data.json ~/sternport-test/data-x.json`, click into Chrome right away, wait about 20 s, then add a link. Same banner and label; `ls` shows no `data.json`.
- [ ] After each case: rename the file back, then **Connect file** → Open existing → `data.json`.

## 6. Read errors and invalid content

- [ ] `touch ~/sternport-test/data.json && chmod 000 ~/sternport-test/data.json`, click into the app. Banner "File data.json could not be read. Writing is paused and editing is blocked…" with **Try again**, label **Read failed**, buttons dimmed, and an error toast "The file could not be read — will try again when you return to this window". (`touch` matters: without a new modification time the app only checks metadata and never reads the content.)
- [ ] `chmod 664 ~/sternport-test/data.json`, **Try again** (or just return to the window): the lock goes away. A toast "The file changed outside the app — reloaded" is fine here.
- [ ] Start-up: `chmod 000 ~/sternport-test/data.json`, reload with F5. Same banner, the default empty data is shown. `chmod 664`, **Try again**: your data loads, **without** the "changed outside" toast.
- [ ] Invalid content: `echo '{ broken' > ~/sternport-test/data.json`, return to the app. Banner "The file changed and can't be read; writing is paused — the file is not valid JSON. Editing is blocked.", label **Writing paused**, buttons dimmed. `cat ~/sternport-test/data.json` still prints `{ broken`.
- [ ] Restore: `cp ~/sternport-test/data.bak.json ~/sternport-test/data.json`, then **Connect file** → Open existing → `data.json`. (The app does not reconnect on its own in this state.)

## 7. Editing blocked

Check in a locked state (Awaiting permission, Read only, Read failed with Try again, Writing paused).

- [ ] **+ Link**, **+ Section**, **+ Page** are dimmed; clicking them shows "Editing is blocked — …" and opens no form. Pressing **N** does the same.
- [ ] Section **+ / ✎ / ×** and link **✎ / ×** show the same toast and change nothing.
- [ ] Dragging a section handle or a page tab does not start. Dropping a link into another section shows the toast and the link stays.
- [ ] Still works: search, Enter opens the first result, clicking a link opens it, dragging a link onto Chrome's tab bar opens it.
- [ ] ⋯ menu: Quick paste from the clipboard, Import browser bookmarks (HTML), Edit this page (name, order), Delete this page and Import data (JSON) are greyed out and cannot be chosen; Export data (JSON) is preselected. Bookmarklet “Add current page”, Change data file, Disconnect data file, Export data (JSON) and Settings… work.

## 8. Forms and dialogs

- [ ] **+ Link** with an empty URL: the error shows inside the form and the form stays open. Fill in the URL and save: the link is added.
- [ ] Add a link labelled `Double test` and double-click Save (or press Enter twice quickly): only one link is added – `grep -c "Double test" ~/sternport-test/data.json` prints `1`.
- [ ] ⋯ → Import browser bookmarks (HTML): choose a bookmarks file, rename it on disk, then click Import. The error "The file could not be read — choose it again" shows inside the form. Clicking Import again shows the same error (the button is not stuck).
- [ ] With any dialog open, Tab to a button and press **N**: nothing happens. Outside dialogs, **N** and **/** work when no text field has focus (typing `n` or `/` in the search field just types), and **Ctrl+K** works anywhere.
- [ ] ⋯ → Edit this page (name, order): the form opens after the menu (chained dialog). Cancel changes nothing.
- [ ] ⋯ → Export data (JSON) → Download → the downloaded file is identical to the data file (`diff`) → ⋯ → Import data (JSON) with that file → the data is unchanged.

## 9. Search

- [ ] Add a link labelled `Tom & Jerry <test>`. Search `&`: one result, the `&` is highlighted and the label is shown in full. Search `<`: the `<` is highlighted. Search `tom`: "Tom" is highlighted (case-insensitive).
- [ ] Search `.*`: no result, no console error.
- [ ] Search looks in labels and URLs, but only labels are highlighted – e.g. `amp` also finds every `example.com` link without a highlight.
- [ ] With the search field focused, Esc clears the search and leaves the field. Enter opens the first result.

## 10. Toasts and language

- [ ] Error toasts stay about 7 s, other toasts about 2 s.
- [ ] Adding a link shows "Added to “Page › Section”".
- [ ] ⋯ → Settings… → Language → Čeština: the UI switches to Czech and adding a link shows „Přidáno do …“. Switch back to English.

## 11. Other browsers

- [ ] Firefox: a banner says the browser can't write to a file, label **Memory only**. Editing works in memory; ⋯ → Export data (JSON) → Download saves `sternport-YYYY-MM-DD.json`; after F5, ⋯ → Import data (JSON) with that file brings the data back.

## 12. Real bookmarks (before a release)

- [ ] Export bookmarks from Chrome (Bookmark manager → ⋮ → Export bookmarks) and import them into a **copy** of your data with both folder options. Check that pages, sections and link counts look right. Never commit the exported `bookmarks*.html` (it is in `.gitignore`).

## 13. Online version (after each release)

Automated tests cover the frame guard, CSP and the manifest. Check by hand only what they can't:

- [ ] Chrome: open https://sternport.ravenstern.com/ and reload with Ctrl+Shift+R. The tab shows the star icon and the console (filter `-gstatic`) is clean.
- [ ] Install the app (install icon in the address bar). It opens in its own window with the star icon.
- [ ] In the installed app, connect a test data file from `~/sternport-test`. Close Chrome completely (`pgrep -x chrome` prints nothing) and start the app again: the file is connected without a permission prompt.
- [ ] Edge on Windows (if available): open the address, install the app, connect a file, add a link.

## Clean up

- [ ] `chmod 664` on any test file you changed, delete test links, remove `data-x.json` and other leftovers in `~/sternport-test`.
