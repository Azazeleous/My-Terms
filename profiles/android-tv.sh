#!/usr/bin/env bash
# [SS][tdoc-10160] Android TV / Fire TV sentinel and media profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=android-tv
source "$ROOT/profiles/azazel.sh"
command -v adb >/dev/null 2>&1 && adb devices -l || echo "ADB not installed or no authorized TV paired."
node "$ROOT/terminal/azazel-terminal.mjs"
