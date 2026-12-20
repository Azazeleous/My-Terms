#!/usr/bin/env bash
# [SS][tdoc-10155] Runtime init: paths, sources, chmod, links and dependencies.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)"
AE="${AE:-$HOME/Æ}"
mkdir -p "$AE"/{bin,autonomous,logs,downloads,system,docs,tmp,cloud/NexusDrive} "$HOME/.config/azazel"
export AE AZAZEL_ROOT="$ROOT"
export PATH="$AE/bin:$AE/autonomous:$ROOT/node_modules/.bin:$PATH"
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1 || ! command -v git >/dev/null 2>&1 || ! command -v python3 >/dev/null 2>&1; then bash "$ROOT/scripts/install-tools.sh"; fi
command -v node >/dev/null && command -v npm >/dev/null && command -v git >/dev/null && command -v python3 >/dev/null || { echo "Node.js, npm, Git and Python 3 are required"; exit 2; }
node -e 'if(Number(process.versions.node.split(".")[0])<22)process.exit(2)' || { echo "Node.js 22+ required"; exit 2; }
bash "$ROOT/scripts/sync-sources.sh"
chmod u+x "$ROOT"/scripts/*.sh "$ROOT"/profiles/*.sh "$ROOT"/terminal/*.mjs "$ROOT"/scripts/build-library-index.py
mkdir -p "$AE/profiles"
ln -sfn "$ROOT/profiles/azazel.sh" "$AE/profiles/azazel.sh"
ln -sfn "$ROOT/profiles/azazel.sh" "$AE/bin/azazel-profile"
ln -sfn "$ROOT/terminal/azazel-cli.mjs" "$AE/bin/azazel"
ln -sfn "$ROOT/terminal/azazel-terminal.mjs" "$AE/bin/azazel-hud"
ln -sfn "$ROOT/scripts/sync-sources.sh" "$AE/bin/azazel-sync"
ln -sfn "$ROOT/scripts/build-library-index.py" "$AE/bin/azazel-index"
ln -sfn "$ROOT/scripts/sentinel.sh" "$AE/bin/azazel-sentinel"
ln -sfn "$ROOT/scripts/install-tools.sh" "$AE/bin/azazel-tools"
mkdir -p "$HOME/.local/share/zsh/site-functions" "$HOME/.local/share/fish/vendor_completions.d"
ln -sfn "$ROOT/completions/_azazel" "$HOME/.local/share/zsh/site-functions/_azazel"
ln -sfn "$ROOT/completions/azazel.fish" "$HOME/.local/share/fish/vendor_completions.d/azazel.fish"
if [[ "${AZAZEL_DEVICE_PROFILE:-desktop}" != termux && "${AZAZEL_INSTALL_DEPS:-1}" == 1 ]]; then npm install --prefix "$ROOT"; fi
if [[ "${AZAZEL_INSTALL_SHELL_HOOK:-0}" == 1 ]]; then
 hook='[ -f "$HOME/Æ/profiles/azazel.sh" ] && source "$HOME/Æ/profiles/azazel.sh"'
 for rc in "$HOME/.bashrc" "$HOME/.zshrc"; do touch "$rc"; grep -Fqx "$hook" "$rc" || printf '\\n%s\\n' "$hook" >> "$rc"; done
fi
echo "[AZAZEL§] initialized. Run: source $ROOT/profiles/azazel.sh"
