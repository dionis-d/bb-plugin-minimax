---
name: minimax-code
description: Set up MiniMax Code sign-in or diagnose its ACP connection on a BB agent host.
---

Run `mcode --version` as the user running the BB host. Account model discovery requires 0.8.3 or later. Run `mcode update` for an older CLI, or use the official quick start for a fresh installation. Restart the host after changing PATH. In a thread created with an older CLI, reselect the model to replace its saved legacy ID.

For Global accounts run `mcode login --region global`. For mainland China accounts run `mcode login`. Use the CLI's browser flow and check `/status` inside `mcode`. Keep credentials in the CLI's own storage.

Choose MiniMax Code when starting a BB thread. The model list and session controls come from the installed CLI. Run `/provider` inside `mcode` to inspect the active model configuration.
