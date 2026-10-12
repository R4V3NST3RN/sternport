#!/usr/bin/env bash
# Vydání SternPortu: draft s sternport.zip → kontrola assetu → publikace po potvrzení → ověření stahování.
# Použití: tools/release.sh vX.Y.Z [--dry-run]
#   Tag musí existovat, být anotovaný (text vydání se bere z něj) a pushnutý.
#   --dry-run: jen kontroly, archiv a testy; na GitHubu nic nezmění.
set -euo pipefail

TAG="${1:-}"
DRY_RUN=false
case "${2:-}" in
  "") ;;
  --dry-run) DRY_RUN=true ;;
  *) echo "Neznámý argument: $2" >&2; exit 2 ;;
esac
[[ "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ && $# -le 2 ]] || { echo "Použití: $0 vX.Y.Z [--dry-run]" >&2; exit 2; }

ASSET="sternport.zip"
die() { echo "✖ $*" >&2; exit 1; }
warn() { echo "⚠ $*" >&2; }
sha() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }

echo "→ přihlášení do GitHubu"
gh auth status >/dev/null 2>&1 || die "gh není přihlášený nebo token neplatí — spusť: gh auth login (detail: gh auth status)"

cd "$(git rev-parse --show-toplevel)"
REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)" || die "z remote origin nejde zjistit repozitář na GitHubu"
TMP="$(mktemp -d)"; trap 'rm -rf -- "$TMP"' EXIT

echo "→ kontrola stromu a tagu"
[[ -z "$(git status --porcelain)" ]] || die "pracovní strom není čistý (git status)"
LOCAL="$(git rev-parse --verify --quiet "refs/tags/$TAG^{commit}")" || die "tag $TAG lokálně neexistuje"
[[ "$(git cat-file -t "refs/tags/$TAG")" == tag ]] || die "tag $TAG není anotovaný — text vydání se bere z anotace (git tag -a)"
REMOTE="$(git ls-remote --tags origin "refs/tags/$TAG^{}" | cut -f1)"
[[ -n "$REMOTE" ]] || REMOTE="$(git ls-remote --tags origin "refs/tags/$TAG" | cut -f1)"
[[ "$REMOTE" == "$LOCAL" ]] || die "tag $TAG není pushnutý nebo se liší od origin (lokálně $LOCAL, origin ${REMOTE:-chybí})"
if gh release view "$TAG" >/dev/null 2>&1; then
  if $DRY_RUN; then warn "vydání $TAG už existuje — ostrý běh by tady skončil"; else die "vydání $TAG už existuje"; fi
fi

echo "→ archiv a testy přímo z obsahu tagu"
git archive --format=zip --prefix=sternport/ -o "$TMP/$ASSET" "$TAG"
SUM="$(sha "$TMP/$ASSET")"
mkdir "$TMP/x" && unzip -q "$TMP/$ASSET" -d "$TMP/x"
echo "  $ASSET: $(find "$TMP/x" -type f | wc -l | tr -d ' ') souborů, $(wc -c <"$TMP/$ASSET" | tr -d ' ') B"
(cd "$TMP/x/sternport" && node --test) || die "testy neprošly"
echo "  $ASSET sha256 $SUM"

if $DRY_RUN; then
  echo "✔ dry-run $TAG: kontroly, archiv i testy prošly; na GitHubu se nic nezměnilo"
  echo "  ostrý běh by dál: gh release create $TAG --draft --verify-tag + $ASSET → kontrola assetu (stav, velikost, digest sha256:$SUM)"
  echo "  → po potvrzení publikace (--latest, spustí nasazení na Pages) → ověření https://github.com/$REPO/releases/latest/download/$ASSET"
  exit 0
fi

echo "→ draft release"
gh release create "$TAG" --draft --verify-tag --title "SternPort ${TAG#v}" --notes-from-tag "$TMP/$ASSET"

echo "→ kontrola assetu v draftu"
INFO="$(gh api "repos/$REPO/releases" --jq ".[] | select(.tag_name == \"$TAG\") | .assets[] | select(.name == \"$ASSET\") | \"\(.state) \(.size) \(.digest)\"")"
read -r STATE SIZE DIGEST <<<"$INFO"
[[ "$STATE" == "uploaded" && "$SIZE" == "$(wc -c <"$TMP/$ASSET" | tr -d ' ')" ]] || die "asset: stav '$STATE', velikost '$SIZE'"
[[ "$DIGEST" == "sha256:$SUM" ]] || die "asset digest $DIGEST ≠ sha256:$SUM"
gh release download "$TAG" -p "$ASSET" -D "$TMP/dl"
[[ "$(sha "$TMP/dl/$ASSET")" == "$SUM" ]] || die "stažený asset z draftu se liší"
echo "  OK — $(gh release view "$TAG" --json url -q .url)"

read -r -p "Publikovat $TAG (spustí nasazení na Pages)? [y/N] " OK
[[ "$OK" == [yY] ]] || { echo "Ponecháno jako draft."; exit 0; }
gh release edit "$TAG" --draft=false --latest

echo "→ ověření releases/latest"
URL="https://github.com/$REPO/releases/latest/download/$ASSET"
for _ in 1 2 3 4 5 6; do
  CODE="$(curl -sIL -o /dev/null -w '%{http_code}' "$URL")"
  [[ "$CODE" == 200 ]] && break
  sleep 5
done
[[ "$CODE" == 200 ]] || die "$URL vrací $CODE"
curl -sL -o "$TMP/latest.zip" "$URL"
[[ "$(sha "$TMP/latest.zip")" == "$SUM" ]] || die "releases/latest vrací jiný soubor"
echo "✔ $TAG vydán, $URL → 200, sha256 sedí"
echo "  nasazení: gh run list --workflow pages.yml -L 1"
