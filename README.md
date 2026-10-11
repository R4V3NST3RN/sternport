# SternPort

A personal link hub – a replacement for browser bookmarks in a single HTML file. Sort links into pages and sections; the data stays in a plain JSON file on your disk. No server, no account, no build step.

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

- A Chromium-based browser (Chrome, Edge). Writing to the file uses the File System Access API.
- Firefox and Safari run the app, but keep the data only in the open window (see Limitations).
- A local web server – Python 3 is enough.

## Getting started

```
git clone https://github.com/R4V3NST3RN/sternport.git
cd sternport
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open **http://localhost:8080/**.

Why a server, and why this exact address:

- Browsers allow writing to a file only in a secure context. `http://localhost` is one; opening the file via `file://` or using `0.0.0.0` is not.
- `--bind 127.0.0.1` keeps the server on your computer; nobody on your local network can reach it.
- Settings and the remembered data file belong to the exact address. `localhost:8080` and `127.0.0.1:8080` are two different apps to the browser, so always use the same one.

## The data file

On first start, choose where the data lives:

- **Open existing** – loads a file you already have; its content replaces what is on screen. The browser then asks whether the app may write to it ("Save changes to …?").
- **Create new** – creates a new file and saves what is on screen into it.

> ⚠️ If you pick an existing file in the **Create new** dialog and confirm replacing it, Chrome empties it before the app can read it – its data is lost. For existing data, always use **Open existing**.

To try the app, copy the example file and open the copy:

```
cp sternport.example.json sternport.json
```

`sternport.json` is in `.gitignore`, so your own data in the repo folder won't be committed by accident.

Every change is saved to the file automatically within a moment. The file is readable JSON – back it up or keep it in git. The browser stores only a reference to the file (in IndexedDB), not the data.

After a browser restart, access to the file is confirmed with one click (the banner with **Connect file**). Chrome may offer permanent access; manage it at `chrome://settings/content/filesystem`.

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

- Your data stays in your file and your browser. The app has no server and no account.
- **Site icons** (Settings) are loaded from Google's favicon service, so Google sees the domains of your links. That's why they are off by default. Apart from them, the app loads nothing from the internet.
- Links with `javascript:`, `data:`, `vbscript:` and `blob:` URLs never run – they are shown as blocked. Other schemes (`mailto:`, `vscode://`, `obsidian://`, …) work.
- All text from the data file is rendered as text, never as HTML.

## Limitations

- **Firefox and Safari** lack the File System Access API: data lives only in the window; ⋯ → Export data (JSON) → Download saves a file, and ⋯ → Import data (JSON) loads it back.
- **Two windows with the same file** aren't coordinated. Use one window at a time.
- **An outside change while a form is open:** the outside change wins and the edit in the form is lost.
- **No undo.** Back up by exporting, or keep the file in git.
- Drag and drop is mouse-only; from the keyboard, change the order of sections and pages with the Position field in their edit dialogs.
- **Create new over an existing file** empties it (see The data file).

## Development

- The whole app is `index.html` – no build step, no dependencies.
- Tests: `node --test` from the repo root (Node 20+). They cover the pure functions (data and URL validation, settings, plurals), the translation dictionary, search highlighting and the sample data in `tests/fixtures/`.
- Manual checklist for Chrome (file access, permissions, UI): [tests/MANUAL.md](tests/MANUAL.md).

## License

MIT – see [LICENSE](LICENSE).
