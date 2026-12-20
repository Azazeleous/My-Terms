#!/usr/bin/env bash
# [SS][tdoc-10162] Local integrity sentinel for source checkouts and profile entrypoints.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
echo "[SENTINEL] $(date -Is) host=$(hostname)"
for p in "$ROOT"/vendor/*; do
 [[ -d "$p/.git" ]] || continue
 if [[ -n "$(git -C "$p" status --porcelain)" ]]; then echo "[DIRTY] $p"; else echo "[CLEAN] $p @ $(git -C "$p" rev-parse --short HEAD)"; fi
done
python3 "$ROOT/scripts/build-library-index.py"
echo "[SENTINEL] source index refreshed."
