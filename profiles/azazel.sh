#!/usr/bin/env bash
# [SS][tdoc-10156] AZAZEL interactive profile; safe to source, shell remains alive.
export AZAZEL_ROOT="${AZAZEL_ROOT:-$(cd "$(dirname "$BASH_SOURCE")/.." && pwd)}"
export AE="${AE:-$HOME/Æ}"
export PATH="$AE/bin:$AE/autonomous:$AZAZEL_ROOT/node_modules/.bin:$PATH"
if [[ -d "$AE/autonomous/scriptures" ]]; then while IFS= read -r d; do PATH="$d:$PATH"; done < <(find "$AE/autonomous/scriptures" -maxdepth 2 -type d 2>/dev/null); export PATH; fi
azazel(){ node "$AZAZEL_ROOT/terminal/azazel-cli.mjs" "$@"; }
azazel-sync(){ bash "$AZAZEL_ROOT/scripts/sync-sources.sh"; }
alias 'AZAZEL!'='find "$AZAZEL_ROOT/vendor/scriptures/automator-hundreds/scripts" -maxdepth 2 -type f 2>/dev/null | sort | head -100'
_azazel_complete(){ local cur="${COMP_WORDS[COMP_CWORD]}"; COMPREPLY=( $(compgen -W 'help status library polyglot relays sync ai browser sentinel' -- "$cur") ); }
if [[ -n "${BASH_VERSION:-}" ]]; then complete -F _azazel_complete azazel; fi
if [[ -n "${ZSH_VERSION:-}" ]]; then autoload -Uz compinit; compinit -i; _azazel_zsh(){ _arguments "1:command:(help status library polyglot relays sync ai browser sentinel)"; }; compdef _azazel_zsh azazel 2>/dev/null || true; fi
