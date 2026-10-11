# Fixtures

Synthetic data files for SternPort. Only harmless addresses (example.com/org, localhost) and deliberately unsafe schemes (`javascript:`) are used.

`tests/fixtures.test.mjs` runs every file through `JSON.parse` + `normalizeData` (the same path as loading in the app) and checks the result. The files can also be opened manually via "Open existing".

- `broken.json` — truncated, invalid JSON. Expected: the app refuses it ("not valid JSON") and does not connect or write to it.
- `empty-pages.json` — `version: 1` with `pages: []`. Expected: refused ("contains no pages").
- `v2.json` — `version: 2`. Expected: refused ("different version of SternPort").
- `foreign.json` — a `package.json` of an unrelated project. Expected: refused ("doesn't contain SternPort data").
- `evil.json` — hostile data: HTML in the page name, section name and a link label; links with `javascript:`, `javascript://`, `data:text/html,<script>` and `vbscript:` URLs; two links sharing the id `dup`; a link id containing HTML (invalid per the id rules); plus normal example.com/org/net links. Expected: loads with 2 new ids reported (the duplicate and the invalid id); the four unsafe links stay in the data but `safeHref` returns null for them (shown as "blocked URL", not clickable); all names are shown as text, no HTML executed.
- `migrate.json` — page 2 has a section named "K rozšíření" without `inbox`. Expected: loads without reported fixes, and that section becomes the default (inbox) section of its page (legacy migration by name). Addresses were replaced with example.com/org; the first page's "Inbox" section already carries the flag.
