#!/usr/bin/env bash
# [SS][tdoc-10157] MacBook / iTerm2 desktop profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=macbook AZAZEL_SYNC_TIER=device
source "$ROOT/profiles/azazel.sh"
AZAZEL_INSTALL_SHELL_HOOK=1 bash "$ROOT/scripts/init.sh"
npm --prefix "$ROOT" start
