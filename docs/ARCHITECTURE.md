# AZAZEL HUD / GAIA / NEXUS architecture

[SS][tdoc-10140] The HUD is the local operator surface. library/registry.json indexes system modules; terminal/azazel-terminal.mjs is a loopback-only command router; bridge/ contains device adapters.

## Cloudflare relay contracts inspected 2026-12-20

- GAIA Worker gaia-genesis-device-relay: /device uses DEVICE_TOKEN over WebSocket; /mcp uses CHATGPT_TOKEN and forwards to the connected device. Durable Object class GaiaRelay is bound as GAIA_RELAY.
- NEXUS Worker nexus-penguin-relay-v1: /v1/enroll, /v1/identity, /v1/heartbeat, /v1/inbox, /v1/ack, /v1/reply. D1 binding RELAY_DB stores device, message, and hash-linked audit records. Health reports execution disabled.
- AZAZEL Worker azazel-stdio-relay: /health, /v1/stdin, /v1/stdout; Durable Object SQLite binding RELAY and AZAZEL_TOKEN secret.

## Start

npm install
npm run check
node terminal/azazel-terminal.mjs
Open http://127.0.0.1:8787.

GAIA device node:
GAIA_DEVICE_TOKEN=<DEVICE_TOKEN> GAIA_MCP_UPSTREAM=http://127.0.0.1:3000/mcp node bridge/gaia-device-agent.mjs

NEXUS device node:
NEXUS_ENROLLMENT_CODE=<issued-one-time-32-char-hex-code> node bridge/nexus-device-agent.mjs

AZAZEL stdio node:
AZAZEL_TOKEN=<AZAZEL_TOKEN> node bridge/stdio-client.mjs

The GAIA agent forwards only to the configured local MCP HTTP endpoint. NEXUS displays and acknowledges messages but never executes them. AZAZEL is a text stream only. The supplied T1595 polyglot source remains preserved but is not automatically executed. The HUD exposes no shell or eval endpoint; polyglot probes only check versions of fixed known runtimes.

## Verification boundary

Cloudflare control-plane inventory and bindings were inspected. Local syntax and HTTP HUD smoke checks are separate from device end-to-end validation. Device credentials, a local MCP HTTP endpoint, and a valid NEXUS enrollment code are required before physical pairing can be claimed.


## Desktop and device runtime

The Electron host runs a local node-pty shell and four independent BrowserWindow pages. Renderer code has no Node integration; the preload bridge exposes only terminal I/O, native directory grants, AI requests and relay operations. OpenAI or Gemini is selected through host environment variables. The device profiles are macOS/iTerm2, Samsung/Termux, ChromeOS/Crostini and Android TV/Fire TV. Source sync uses fast-forward-only Git updates, executable-bit repair for shebang scripts and SHA-256 inventory receipts.
