#!/usr/bin/env bash
# [SS][tdoc-10161] Install compatible runtimes and defensive utilities through native package managers.
set -Eeuo pipefail
defense=()
if [[ "${AZAZEL_DEFENSE_TOOLS:-0}" == 1 ]]; then defense=(nmap yara clamav lynis); fi
if command -v pkg >/dev/null 2>&1; then pkg install -y nodejs-lts git gh python openssh termux-api jq ripgrep "${defense[@]}"
elif command -v brew >/dev/null 2>&1; then brew install node git python jq ripgrep "${defense[@]}"
elif command -v apt-get >/dev/null 2>&1; then sudo apt-get update && sudo apt-get install -y nodejs npm git curl jq ripgrep python3 "${defense[@]}"
elif command -v dnf >/dev/null 2>&1; then sudo dnf install -y nodejs npm git curl jq ripgrep python3 "${defense[@]}"
elif command -v pacman >/dev/null 2>&1; then sudo pacman -Sy --needed --noconfirm nodejs npm git curl jq ripgrep python "${defense[@]}"
else echo "No supported package manager found."; exit 2
fi
echo "[AZAZEL§] package installation complete."
