#!/usr/bin/env bash
# [SS][tdoc-10161] Install compatible defensive utilities through native package managers.
set -Eeuo pipefail
packages=(git curl jq ripgrep python)
if [[ "${AZAZEL_DEFENSE_TOOLS:-0}" == 1 ]]; then packages+=(nmap yara clamav lynis); fi
if command -v pkg >/dev/null 2>&1; then pkg install -y "${packages[@]}"
elif command -v brew >/dev/null 2>&1; then brew install "${packages[@]}"
elif command -v apt-get >/dev/null 2>&1; then sudo apt-get update && sudo apt-get install -y "${packages[@]}"
elif command -v dnf >/dev/null 2>&1; then sudo dnf install -y "${packages[@]}"
elif command -v pacman >/dev/null 2>&1; then sudo pacman -Sy --needed --noconfirm "${packages[@]}"
else echo "No supported package manager found."; exit 2
fi
echo "[AZAZEL§] package installation complete."
