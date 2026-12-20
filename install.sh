#!/usr/bin/env bash
# [SS][tdoc-10143] AZAZEL bootstrap / source-linked / no shell termination.
set +e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AE="${AE:-$HOME/Æ}"
mkdir -p "$AE/logs" "$AE/bin" "$AE/docs"
chmod +x "$0" "$ROOT/terminal/azazel-terminal.mjs" "$ROOT/bridge/gaia-device-agent.mjs" "$ROOT/bridge/nexus-device-agent.mjs" "$ROOT/bridge/stdio-client.mjs" 2>/dev/null
printf '[%s] [SS][tdoc-10143] source=%s\n' "$(date -Is)" "$ROOT" | tee -a "$AE/logs/ss_activity_$(date +%Y%m%d).log"
if command -v node >/dev/null 2>&1; then node --check "$ROOT/terminal/azazel-terminal.mjs"; node --check "$ROOT/bridge/gaia-device-agent.mjs"; node --check "$ROOT/bridge/nexus-device-agent.mjs"; else printf 'Node.js 22+ is required.\n'; fi
printf '[AZAZEL] Bootstrap checks complete. SESSION ALIVE.\n'
