# AZAZEL source integration

The Scriptures catalog is the canonical source index for project dependencies, device recipes, TDOC records and automators. The runtime pulls it into vendor/scriptures and generates SHA-256 source receipts.

The accessibility source is machackabook/Acessibilities-Read-Screens. Its screen-reader overlay, live announcements, speech synthesis, contrast settings and accessible DOM patterns are retained under vendor/Acessibilities-Read-Screens.

The HyperTerminal source is machackabook/Cryptics-Hyper-Terminal-OS. It is pulled alongside Scriptures and indexed by the same source inventory.

Source pulls use fast-forward-only updates. Local edits are preserved. Shebang-bearing scripts receive executable permission after each successful pull. Private repositories use the authenticated GitHub CLI.
