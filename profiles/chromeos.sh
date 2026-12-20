#!/usr/bin/env bash
# [SS][tdoc-10159] ChromeOS Crostini / Linux profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=chromeos
source "$ROOT/profiles/azazel.sh"
