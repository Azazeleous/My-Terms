#!/usr/bin/env bash
# [SS][tdoc-10160] Android TV / Fire TV sentinel and media profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=android-tv AZAZEL_SYNC_TIER=device
if command -v pkg >/dev/null 2>&1; then pkg install -y nodejs-lts git gh python android-tools termux-api; fi
source "$ROOT/profiles/azazel.sh"
AZAZEL_DEVICE_PROFILE=android-tv AZAZEL_SYNC_TIER=device AZAZEL_INSTALL_DEPS=0 bash "$ROOT/scripts/init.sh"
command -v adb >/dev/null 2>&1 && adb devices -l || echo "ADB not installed or no authorized TV paired."
node "$ROOT/terminal/azazel-terminal.mjs"
