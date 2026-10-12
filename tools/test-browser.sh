#!/usr/bin/env bash
# Testy v prohlížeči (tests/browser, Playwright) s limitem paměti; argumenty jdou dál do playwright test.
# Použití: tools/test-browser.sh [argumenty playwright test]   PW_CHANNEL=chrome (výchozí) = nainstalovaný Chrome
set -uo pipefail

cd "$(dirname "$0")/../tests/browser" || exit 1
export PW_CHANNEL="${PW_CHANNEL-chrome}"

if [[ ! -d node_modules ]]; then
  npm ci --no-audit --no-fund || { echo "✖ npm ci selhalo" >&2; exit 1; }
fi

if command -v systemd-run >/dev/null && systemd-run --user --scope --quiet true 2>/dev/null; then
  systemd-run --user --scope --quiet -p MemoryMax=2G -p MemorySwapMax=0 npx playwright test --workers=1 "$@"
  STATUS=$?
else
  echo "⚠ systemd-run --user není k dispozici — testy poběží bez limitu paměti" >&2
  npx playwright test --workers=1 "$@"
  STATUS=$?
fi

# po běhu nesmí zůstat Chrome z testů (profil playwright_*) ani server na portech testů;
# vzory jsou ukotvené na začátek příkazové řádky, ať nechytí shell, který jen obsahuje stejný text
sleep 1
LEFT="$(pgrep -af "^[^ ]*chrom[^ ]* .*--user-data-dir=[^ ]*playwright_chrom|^(/bin/sh -c )?node server\.mjs (${APP_PORT:-18080}|${HOST_PORT:-18081})\$" || true)"
if [[ -n "$LEFT" ]]; then
  echo "⚠ po testech zůstaly běžet procesy:" >&2
  echo "$LEFT" >&2
else
  echo "✔ po testech nezůstal žádný Chrome z testů ani server na portech ${APP_PORT:-18080}/${HOST_PORT:-18081}"
fi
exit "$STATUS"
