#!/usr/bin/env bash
# [SS][tdoc-10159] ChromeOS Crostini / Linux profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=chromeos AZAZEL_SYNC_TIER=device
source "$ROOT/profiles/azazel.sh"

AZAZEL_DEVICE_PROFILE=chromeos AZAZEL_SYNC_TIER=device AZAZEL_INSTALL_SHELL_HOOK=1 bash "$ROOT/scripts/init.sh"
npm --prefix "$ROOT" start
