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
