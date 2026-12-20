#!/usr/bin/env bash
# [SS][tdoc-10157] MacBook / iTerm2 desktop profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=macbook
source "$ROOT/profiles/azazel.sh"
bash "$ROOT/scripts/init.sh"
npm --prefix "$ROOT" start
