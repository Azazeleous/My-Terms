#!/usr/bin/env bash
# [SS][tdoc-10158] Samsung / Termux / ACode / Xed / MT2 profile.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
export AZAZEL_ROOT="$ROOT" AZAZEL_DEVICE_PROFILE=termux AZAZEL_SYNC_TIER=device AE="${AE:-$HOME/Æ}"
mkdir -p "$AE"/{bin,autonomous,logs,downloads,system,docs,tmp,cloud/NexusDrive}
if command -v pkg >/dev/null 2>&1; then pkg install -y nodejs-lts git gh python openssh termux-api; fi
source "$ROOT/profiles/azazel.sh"
AZAZEL_DEVICE_PROFILE=termux AZAZEL_SYNC_TIER=device AZAZEL_INSTALL_DEPS=0 bash "$ROOT/scripts/init.sh"
node "$ROOT/terminal/azazel-terminal.mjs"
