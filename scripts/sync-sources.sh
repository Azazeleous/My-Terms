#!/usr/bin/env bash
# [SS][tdoc-10153] Pull, fast-forward, permission-repair and index trusted sources.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
AE="${AE:-$HOME/Æ}"
mkdir -p "$ROOT/vendor" "$ROOT/logs" "$AE/bin"
LOG="$ROOT/logs/source-sync-$(date +%Y%m%d).log"
exec > >(tee -a "$LOG") 2>&1
command -v git >/dev/null || { echo "git required"; exit 2; }
command -v python3 >/dev/null || { echo "python3 required"; exit 2; }
command -v gh >/dev/null 2>&1 && gh auth setup-git >/dev/null 2>&1 || true
TIER="${AZAZEL_SYNC_TIER:-core}"
PROFILE="${AZAZEL_DEVICE_PROFILE:-generic}"
link_managed(){ local source="$1" target="$2"; if [[ -L "$target" || ! -e "$target" ]]; then ln -sfn "$source" "$target"; else echo "[KEEP] existing user path: $target"; fi; }
while IFS="|" read -r repo branch tier; do
 [[ -z "$repo" ]] && continue
 name="${repo##*/}"; dest="$ROOT/vendor/$name"; url="https://github.com/$repo.git"
 echo "[PULL] $repo"
 if [[ -d "$dest/.git" ]]; then
  if [[ -n "$(git -C "$dest" status --porcelain)" ]]; then echo "[HOLD] local edits preserved: $dest"; continue; fi
  git -C "$dest" fetch --prune origin "$branch"
  git -C "$dest" merge --ff-only "origin/$branch"
 else
  git clone --filter=blob:none --depth 1 --branch "$branch" "$url" "$dest" || { echo "[WARN] pull skipped: $repo (check private-repo auth)"; continue; }
 fi
 find "$dest" -type f \( -name '*.sh' -o -name '*.bash' -o -name '*.fish' -o -name '*.py' -o -name '*.js' -o -name '*.mjs' \) -print0 | while IFS= read -r -d '' f; do
  head -n 1 "$f" | grep -q '^#!' && chmod u+x "$f" || true
 done
 mkdir -p "$AE/cloud/NexusDrive" "$AE/autonomous"
  link_managed "$dest" "$AE/cloud/NexusDrive/$name"
  if [[ -d "$dest/automator-hundreds/scripts" ]]; then link_managed "$dest/automator-hundreds/scripts" "$AE/autonomous/scriptures"; fi
  echo "[LINK] $name @ $(git -C "$dest" rev-parse --short HEAD)"
done < <(python3 - "$ROOT/library/source-manifest.json" "$ROOT/library/device-sources.json" "$TIER" "$PROFILE" <<'PY'
import json,sys
manifest=json.load(open(sys.argv[1]))
device_map=json.load(open(sys.argv[2]))["profiles"]
tier,profile=sys.argv[3],sys.argv[4]
wanted=set(device_map.get(profile,[]))
for x in manifest["sources"]:
 include=x["tier"]=="core" or tier=="all" or (tier=="device" and x["repo"] in wanted)
 if include: print("|".join((x["repo"],x["branch"],x["tier"])))
PY
)
python3 "$ROOT/scripts/build-library-index.py"
echo "[DONE] source sync complete."
