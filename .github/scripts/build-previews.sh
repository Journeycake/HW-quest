#!/usr/bin/env bash
# Builds a test copy of every open same-repo pull request under preview/pr-N/.
# Each copy gets its own storage keys, database name and offline cache, so testing
# it never reads or changes the live app's data on the same device.
set -euo pipefail
: "${REPO:?}"
rm -rf preview && mkdir -p preview
gh api "repos/$REPO/pulls?state=open&per_page=100" \
  --jq ".[] | select(.head.repo.full_name == \"$REPO\") | \"\(.number) \(.head.ref) \(.head.sha) \(.title)\"" > /tmp/prs.txt
links=""
while read -r n ref sha title; do
  [ -n "$n" ] || continue
  d="preview/pr-$n"; mkdir -p "$d"
  git fetch -q --depth=1 origin "$sha"
  git archive "$sha" | tar -x -C "$d"
  rm -rf "$d/.github" "$d/preview" "$d/supabase" "$d/tests" "$d/tools" "$d/LICENSE" "$d/.nojekyll"
  ns="pr$n-"
  # separate local storage, IndexedDB and cache from the live app
  sed -i "s/'hq1/'${ns}hq1/g; s/indexedDB.open('hwq'/indexedDB.open('${ns}hwq'/g" "$d/index.html"
  sed -i "s/const C='\([^']*\)'/const C='${ns}\1'/; s/ks.filter(k=>k!==C)/ks.filter(k=>k!==C\&\&k.startsWith('${ns}'))/" "$d/sw.js"
  # name the installed icon and tab so it can't be mixed up with the real app
  sed -i "s/\"name\": *\"[^\"]*\"/\"name\": \"HW-quest test PR $n\"/; s/\"short_name\": *\"[^\"]*\"/\"short_name\": \"PR $n test\"/" "$d/manifest.webmanifest"
  sed -i "s|<title>[^<]*</title>|<title>PR $n test</title>|; s|name=\"apple-mobile-web-app-title\" content=\"[^\"]*\"|name=\"apple-mobile-web-app-title\" content=\"PR $n test\"|" "$d/index.html"
  banner="<div style=\"background:#7c3aed;color:#fff;font:700 14px/1.4 system-ui,sans-serif;padding:8px 16px;text-align:center\">TEST COPY of PR $n ($(echo "$sha" | cut -c1-7)). Its data is kept apart from the real app. Don't join your real family code here.</div>"
  sed -i "0,/<main class=\"band\">/s||${banner//|/\\|}<main class=\"band\">|" "$d/index.html"
  # every rename must have happened, or the copy could touch real data
  grep -q "'${ns}hq1'" "$d/index.html" && grep -q "indexedDB.open('${ns}hwq'" "$d/index.html" && grep -q "const C='${ns}" "$d/sw.js" && grep -q "TEST COPY of PR $n" "$d/index.html" \
    || { echo "PR $n: storage isolation check failed, skipping"; rm -rf "$d"; continue; }
  if grep -q "'hq1\|indexedDB.open('hwq'" "$d/index.html"; then echo "PR $n: un-renamed storage key left, skipping"; rm -rf "$d"; continue; fi
  safe=$(printf '%s' "$title" | sed 's/&/\&amp;/g; s/</\&lt;/g; s/>/\&gt;/g')
  links="$links<li><a href=\"pr-$n/\">PR $n</a>: $safe <small>($(echo "$sha" | cut -c1-7))</small></li>"
  echo "built PR $n at $sha"
done < /tmp/prs.txt
cat > preview/index.html <<HTML
<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>HW-quest test copies</title>
<body style="font:18px/1.5 system-ui,sans-serif;max-width:40em;margin:2em auto;padding:0 1em">
<h1>HW-quest test copies</h1><p>One copy per open pull request. Each keeps its own test data, apart from the real app.</p>
<ul>${links:-<li>No open pull requests.</li>}</ul></body></html>
HTML
