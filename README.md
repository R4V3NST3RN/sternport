# SternPort

A personal link hub – a replacement for browser bookmarks in a single HTML file. Sort links into pages and sections; the data stays in a plain JSON file on your disk. No backend, no account, no build step.

**Use it online:** **https://sternport.ravenstern.com/** – or run it on your own computer (see [Run locally](#run-locally)).

**English** · [Česky](README.cs.md)

## Features

- **Pages, sections, links.** Every page has a default section where new links land when you don't pick one.
- **Search** across labels and addresses (Ctrl+K or `/`; Enter opens the first result).
- **Drag and drop** sections, pages and links with the mouse. A link can also be dragged out of the app, e.g. onto the tab bar.
- **Import bookmarks** from Chrome or Firefox (HTML export) and **quick paste** addresses from the clipboard.
- **Export and import** all data as a JSON file (backup).
- **English and Czech** UI (English by default; switch in Settings).
- **Site icons**, optional (off by default, see Privacy).

## Requirements

- A Chromium-based browser: Chrome or Edge (Edge is part of Windows 10 and 11). Writing to the file uses the File System Access API.
- Firefox and Safari run the app, but keep the data only in the open window (see Limitations).
- Only for running it locally: a local web server – Python 3 is enough.

## Use online

1. Open **https://sternport.ravenstern.com/** in Chrome or Edge.
2. Optional: install it as an app – use the install icon at the right end of the address bar, or the browser menu. The app then opens in its own window, and the browser keeps its access to your data file, so you don't confirm it after every restart.
3. Choose your data file (see [The data file](#the-data-file)).

Good to know:

- You need internet to open the app. Your data file stays on your disk and is never sent anywhere (only site icons, if you switch them on, send your links' domains to Google – see Privacy and security).
- Online there is always only the latest version. Older versions are on the [Releases](https://github.com/R4V3NST3RN/sternport/releases) page.
- To the browser, every address and every browser is a separate app. The online version, a local copy, Chrome and Edge each remember their own settings and data file. You can connect the same data file in all of them.

## Run locally

Download `sternport.zip` from the [latest release](https://github.com/R4V3NST3RN/sternport/releases/latest) and unpack it (it creates a `sternport` folder), or clone the repo. Then start a local server in that folder:

```
cd sternport        # after unpacking the ZIP
# or: git clone https://github.com/R4V3NST3RN/sternport.git && cd sternport
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open **http://localhost:8080/**.

Why a server, and why this exact address:

- Browsers allow writing to a file only in a secure context. `http://localhost` is one; opening the file via `file://` or using `0.0.0.0` is not.
- `--bind 127.0.0.1` keeps the server on your computer; nobody on your local network can reach it.
- Settings and the remembered data file belong to the exact address. `localhost:8080` and `127.0.0.1:8080` are two different apps to the browser, so always use the same one.
- The server makes every file in the folder available to the browser. Keep your data file somewhere else (e.g. in Documents), not in the app folder.

## The data file

On first start, choose where the data lives:

- **Open existing** – loads a file you already have; its content replaces what is on screen. The browser then asks whether the app may write to it ("Save changes to …?").
- **Create new** – creates a new file and saves what is on screen into it.

> ⚠️ If you pick an existing file in the **Create new** dialog and confirm replacing it, Chrome empties it before the app can read it – its data is lost. For existing data, always use **Open existing**.

To try the app, copy the example file outside the app folder and open the copy:

```
cp sternport.example.json ~/Documents/sternport.json
```

Every change is saved to the file automatically within a moment. The file is readable JSON – back it up or keep it in git. The browser stores only a reference to the file (in IndexedDB), not the data.

After a browser restart, access to the file is confirmed with one click (the banner with **Connect file**). An installed app keeps the access permanently (see [Use online](#use-online)). In the browser, Chrome may offer permanent access too; manage it at `chrome://settings/content/filesystem`.

### File states

When the file can't be written safely, the app blocks editing and explains why in the banner at the top. Searching and opening links keep working.

| Header label | What happened | What to do |
|---|---|---|
| Awaiting permission | After a restart, the browser needs you to confirm access. | Click **Connect file**. |
| Read only | The browser didn't allow writing. | Click **Allow writing**. |
| Read failed + **Try again** | The file can't be read (permissions, another program is writing it). Writing is paused. | Fix the cause and click **Try again**, or just come back to the window. |
| Read failed + "can't be used" | The file is missing (moved, renamed or deleted) or unusable (not JSON, not SternPort data, from a different version, or without any pages). The app disconnects, writes nothing and **never recreates the file**. | **Connect file** → Open existing (new location), or Create new to save what is on screen. |
| Writing paused | The file changed outside the app and isn't valid. Nothing is written. | Fix the file and connect it again (**Connect file**). |
| Write failed | Writing to the file failed for another reason (a message says so). Editing stays possible, the changes wait in the window. | Check the file's permissions; the next change tries to write again. |
| Not connected / Memory only | No file; changes live only in this window. | Connect a file, or export the data (⋯ → Export data (JSON)). |

Changes made outside the app (another window, an editor, git) win: the app reloads the file when you come back to the window.

### Data format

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

- The first page is the home page. A page's default section is marked with `"inbox": true`.
- Ids may contain letters, digits, `_` and `-` (at most 64 characters).
- On load, the app checks and repairs the data (e.g. invalid or duplicate ids) and tells you what it fixed. Fields outside this format are left out, so they disappear on the next save.
- A file with a different `version` is refused and left unchanged.

## Keyboard

| Key | Action |
|---|---|
| Ctrl+K (⌘K on Mac) | Search, works everywhere |
| `/` | Search, outside text fields |
| Enter (in search) | Open the first result |
| Esc (in search) | Clear the search |
| N | New link, outside text fields |
| Esc (in a dialog) | Close the dialog |

More actions are in the **⋯** menu:

- Quick paste from the clipboard
- Import browser bookmarks (HTML)
- Bookmarklet “Add current page”
- Edit this page (name, order)
- Delete this page
- Change data file
- Disconnect data file
- Export data (JSON)
- Import data (JSON)
- Settings…

### Importing bookmarks

Export them first – Chrome: Bookmark manager → ⋮ → Export bookmarks; Firefox: Library → Import and Backup → Export Bookmarks to HTML. Then in SternPort choose ⋯ → Import browser bookmarks (HTML). Top-level folders become pages, or everything goes onto the current page with folders as sections. Only http, https, ftp and mailto links are imported, and a link already in the same section is skipped. The browser's root folders (e.g. Bookmarks bar) don't become pages or sections; their direct links go to the default section of the current page.

## Privacy and security

- Your data stays in your file and your browser. There is no backend and no account.
- **Site icons** (Settings) are loaded from Google's favicon service, so Google sees the domains of your links. That's why they are off by default. Apart from them, the app loads nothing from the internet.
- Links with `javascript:`, `data:`, `vbscript:` and `blob:` URLs never run – they are shown as blocked. Other schemes (`mailto:`, `vscode://`, `obsidian://`, …) work.
- All text from the data file is rendered as text, never as HTML.
- The online version is a static page on GitHub Pages. Like any website, GitHub sees requests for the page (IP address, browser). The app sets no cookies and has no analytics.
- A Content Security Policy lets the page run only its own script and load nothing else from the internet, except site icons when they are switched on.
- The app refuses to run inside a frame on another page; it shows a link to open it directly instead.

## Limitations

- **Firefox and Safari** lack the File System Access API: data lives only in the window; ⋯ → Export data (JSON) → Download saves a file, and ⋯ → Import data (JSON) loads it back.
- **Two windows with the same file** aren't coordinated. Use one window at a time.
- **An outside change while a form is open:** the outside change wins and the edit in the form is lost.
- **No undo.** Back up by exporting, or keep the file in git.
- Drag and drop is mouse-only; from the keyboard, change the order of sections and pages with the Position field in their edit dialogs.
- **Create new over an existing file** empties it (see The data file).

## Development

- The app is `index.html`. `manifest.webmanifest` and `icons/` are only needed to install it as an app. No build step, no runtime dependencies.
- After any change to the script in `index.html`, update its hash in the Content Security Policy: `node tools/csp-hash.mjs --write`. Without it the browser won't run the app, and the tests fail.
- Tests: `node --test` from the repo root (Node 20+), no dependencies. They cover the pure functions (data and URL validation, settings, plurals), the translation dictionary, search highlighting, the sample data in `tests/fixtures/` and the CSP hash.
- Browser tests (frame guard, CSP, manifest): `tools/test-browser.sh`. They use Playwright from `tests/browser/` (installed on first run) with your installed Chrome, one worker and a 2 GB memory limit (Linux with systemd).
- Manual checklist for Chrome (file access, permissions, UI, the online version): [tests/MANUAL.md](tests/MANUAL.md).
- Releases: `tools/release.sh vX.Y.Z [--dry-run]`, from a clean working tree with a pushed annotated tag. The tag message becomes the release notes. The script attaches `sternport.zip` and publishes the release. Publishing deploys the app to GitHub Pages.

## License

MIT – see [LICENSE](LICENSE).
