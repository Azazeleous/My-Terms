# My-Terms

## AZAZEL Profile Header

The following header is preserved verbatim from the supplied AZAZEL profile artifact.

```text
# ==============================================================================
# KALI LINUX DRAGON // AZAZEL MULTI-RUNTIME POLYGLOT (T1595: Active Scanning)
# ==============================================================================
#               ______________
#         ,===:'.,            `-._
#              `:.`---.__         `-._
#                `:.     `--.         `.
#                  \.        `.         `.
#          (,,(,    \.         `.   ____,-`.,
#       (,'     `/   \.   ,--.___`.'
#   ,  ,'  ,--.  `,   \.;'         `
#    `{D, {    \  :    \;
#      V,,'    /  /    //
#      j;;    /  ,' ,-//.    ,---.      ,
#      \;'   /  ,' /  _  \  /  _  \   ,'/
#            \   `'  / \  `'  / \  `.' /
#             `.___,'   `.__,'   `.__,'
#    KALI LINUX DRAGON // AZAZEL MITRE POLYGLOT
```

## AZAZEL stdin/stdout integration

**Cloudflare Worker:** `azazel-stdio-relay`  
**Endpoint:** `https://azazel-stdio-relay.saytyarnornglorei.workers.dev`  
**Durable storage:** SQLite-backed Durable Object, one shared relay object.  
**Retention:** seven days, with a hard cap of 10,000 events.  
**Authentication:** bearer token stored as the Worker secret `AZAZEL_TOKEN`.

### Channels

- `POST /v1/stdin` — append a message to the persistent stdin channel.
- `GET /v1/stdin?after=0&limit=100` — read stdin events after a cursor.
- `POST /v1/stdout` — publish output to the stdout channel.
- `GET /v1/stdout?after=0&limit=100` — read stdout events after a cursor.
- `GET /health` — public service health metadata; no secret or message data.

Every write accepts JSON with a string `data` field and optional `node` and `metadata`. Message bodies are limited to 32,768 characters. Reads are cursor-based; the Node.js client persists its receive cursor locally and resumes from that position while events remain within the seven-day retention window.

### Node.js client

Set credentials in the environment rather than committing them:

```bash
export AZAZEL_RELAY_URL="https://azazel-stdio-relay.saytyarnornglorei.workers.dev"
export AZAZEL_TOKEN="<the-issued-token>"
export AZAZEL_NODE_ID="$(hostname)"
node bridge/stdio-client.mjs
```

The client forwards local stdin lines to the remote stdin channel and prints messages from the stdout channel. A second node can reverse the channels with `AZAZEL_SEND_CHANNEL=stdout` and `AZAZEL_RECEIVE_CHANNEL=stdin`.

### Security boundary

This is a persistent authenticated stream bridge, not a remote terminal. It never evaluates JavaScript, invokes a shell, or executes received messages. Keep the bearer token private. Rotate it by replacing the Worker secret and updating every authorized node.

## Repository artifacts

- `profiles/AZAZEL_T1595_POLYGLOT.sh` — exact supplied polyglot source artifact.
- `cloudflare/azazel-stdio-relay/worker.js` — deployed Worker source.
- `bridge/stdio-client.mjs` — Node.js stdin/stdout client.
- `README.md` — profile header and integration documentation.

## Provenance

The Architect / Nexus / Cryptic News LLC  
Project: The Nexus Generation: GaiaSSoul  
Series: The Nexus of Gaia  
TDOC: 10131 / 10132


## AZAZEL HUD + GAIA / NEXUS relay integration

The AZAZEL-motif HUD is served locally by terminal/azazel-terminal.mjs. It indexes connected and documented subsystems from library/registry.json and provides relay health plus a controlled terminal.

| Connection | Deployed Worker | Role |
|---|---|---|
| GAIA device relay | gaia-genesis-device-relay | WebSocket device tunnel and authenticated MCP proxy |
| NEXUS relay | nexus-penguin-relay-v1 | D1-backed enrollment, inbox, acknowledgements, heartbeat, replies |
| AZAZEL stdio relay | azazel-stdio-relay | Durable Object-backed authenticated stdin/stdout |

### Start the HUD

    npm install
    npm run check
    node terminal/azazel-terminal.mjs

Open http://127.0.0.1:8787. The server binds to loopback only. Commands are allowlisted: help, status, library, polyglot, send azazel, send nexus, and gaia mcp. It does not expose arbitrary shell execution or eval.

### Connect device-side agents

GAIA device node (Node.js 22+):

    export GAIA_DEVICE_TOKEN="<DEVICE_TOKEN configured for the GAIA Worker>"
    export GAIA_MCP_UPSTREAM="http://127.0.0.1:3000/mcp"
    node bridge/gaia-device-agent.mjs

The device agent forwards relay requests only to the explicitly configured local MCP HTTP endpoint. The GAIA Worker's /mcp caller separately authenticates with GAIA_CHATGPT_TOKEN.

NEXUS device node (requires a valid one-time 32-character lowercase hex enrollment code):

    export NEXUS_ENROLLMENT_CODE="<issued-enrollment-code>"
    node bridge/nexus-device-agent.mjs

The agent generates a device token, stores it in ~/.config/azazel/nexus-device.json with owner-only permissions, and then polls the inbox. Messages are displayed and acknowledged, never executed.

AZAZEL stdio node:

    export AZAZEL_TOKEN="<AZAZEL_TOKEN>"
    node bridge/stdio-client.mjs

### Polyglot library boundary

library/registry.json indexes the known subsystems and their integration state. The polyglot command performs version-only probes for fixed known runtimes (Bash, Python, Node.js, PHP, Clang, Rust, and Go). The supplied T1595 polyglot remains a preserved source artifact and is not automatically executed.

### Verification boundary

Cloudflare control-plane inventory and Worker bindings were inspected on 2026-12-20. Local syntax and HUD smoke checks are separate from device end-to-end validation. Physical GAIA connectivity, a valid NEXUS enrollment code, credentials, and a running local MCP endpoint are still required before device pairing can be claimed.

## Provenance update

The Architect / Nexus / Cryptic News LLC · The Nexus Generation: GaiaSSoul · TDOC-10140 through TDOC-10143.

CI: GitHub Actions workflow .github/workflows/azazel-check.yml runs the Node 22 syntax, HUD script, and registry checks on pushes and pull requests to main.


## Native AZAZEL runtime

- Initialize paths and pull source repositories: `bash scripts/init.sh`
- Pull/update source repositories: `npm run sync`
- Launch native Electron terminal: `npm start`
- Run the Termux profile: `bash profiles/termux.sh`

The source manifest pulls Scriptures, Acessibilities-Read-Screens and Cryptics-Hyper-Terminal-OS. The desktop host includes a native PTY, live AI provider adapter, four independent BrowserWindow pages, storage directory grants and live GAIA/NEXUS/AZAZEL relay telemetry. See `docs/SOURCE-INTEGRATION.md`.

AI provider configuration: set `AZAZEL_AI_PROVIDER=openai` with `OPENAI_API_KEY`, or `AZAZEL_AI_PROVIDER=gemini` with `GEMINI_API_KEY`. Credentials remain in the host environment.

Device profiles: `profiles/macbook.sh`, `profiles/termux.sh`, `profiles/chromeos.sh`, `profiles/android-tv.sh`.


## Device-specific source pulls

The runtime selects source repositories from `library/device-sources.json` using `AZAZEL_DEVICE_PROFILE`. It pulls the three core sources plus the device's project set. To pull the full manifest, run `AZAZEL_SYNC_TIER=all npm run sync`. Private repositories require `gh auth login` on the device.

Commands: `azazel status`, `azazel library`, `azazel polyglot`, `azazel sync`, `azazel sentinel`, `azazel ai <prompt>`, `azazel gaia <JSON-RPC>`, `azazel nexus <message>`, `azazel <message>` (AZAZEL stdin).

MacBook: `bash profiles/macbook.sh` · Samsung: `bash profiles/termux.sh` · ChromeOS: `bash profiles/chromeos.sh` · Android TV: `bash profiles/android-tv.sh` · Windows: `powershell -ExecutionPolicy Bypass -File profiles/windows.ps1`.
