#!/usr/bin/env bash
# Builds the test copy of one branch into test-copy/. Used by Cloudflare Pages (build command: bash tools/build-test-copy.sh,
# output folder: test-copy). Every branch gets its own web address there, so a test copy can't reach the live app's data on the same device.
set -euo pipefail
cd "$(dirname "$0")/.."
out=test-copy; branch="${CF_PAGES_BRANCH:-$(git rev-parse --abbrev-ref HEAD)}"; sha="${CF_PAGES_COMMIT_SHA:-$(git rev-parse HEAD)}"
rm -rf "$out"; mkdir "$out"
page(){ printf '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title><body style="font:18px/1.5 system-ui,sans-serif;max-width:40em;margin:2em auto;padding:0 1em"><h1>%s</h1><p>%s</p></body></html>\n' "$1" "$1" "$2"; }
if [ "$branch" = main ]; then # the live app stays at its own address; this one only holds test copies
  page "HW-quest test copies" "Each open pull request has its own test copy. Open it from the link on the pull request." > "$out/index.html"; exit 0; fi
git archive "$sha" | tar -x -C "$out"
( cd "$out"; rm -rf .github preview supabase tests tools docs LICENSE .nojekyll README.md CHANGELOG.md )
page "Page not found" "This test copy has no such page." > "$out/404.html"
# this host answers folder/index.html with a redirect to folder/, which the offline cache can't replay: open the game by its folder
sed -i "s#'fling/index.html?v=#'fling/?v=#" "$out/index.html"
sed -i "s#'dolphin/index.html?v=#'dolphin/?v=#" "$out/index.html"
name=$(printf '%s' "$branch" | tr -cd 'A-Za-z0-9/_.-' | cut -c1-60)
sed -i 's/"name": *"[^"]*"/"name": "HW-quest test copy"/; s/"short_name": *"[^"]*"/"short_name": "HW test"/' "$out/manifest.webmanifest"
sed -i 's|<title>[^<]*</title>|<title>HW-quest test copy</title>|; s|name="apple-mobile-web-app-title" content="[^"]*"|name="apple-mobile-web-app-title" content="HW test"|' "$out/index.html"
banner="<div style=\"background:#7c3aed;color:#fff;font:700 14px/1.4 system-ui,sans-serif;padding:8px 16px;text-align:center\">TEST COPY of $name (${sha:0:7}). Its data is kept apart from the real app. Don't join your real family code here.</div>"
sed -i "0,/<main class=\"band\">/s||${banner//|/\\|}<main class=\"band\">|" "$out/index.html"
grep -q "TEST COPY of" "$out/index.html" || { echo "The test banner is missing"; exit 1; }
