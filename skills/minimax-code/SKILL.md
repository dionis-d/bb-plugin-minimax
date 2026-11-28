---
name: minimax-code
description: Set up MiniMax Code sign-in or diagnose its ACP connection on a BB agent host.
---

Run `mcode --version` as the user running the BB host. Install MiniMax Code using its official quick start if the command is missing. Restart the host after changing PATH.

For Global accounts run `mcode login --region global`. For mainland China accounts run `mcode login`. Use the CLI's browser flow and check `/status` inside `mcode`. Keep credentials in the CLI's own storage.

Choose MiniMax Code when starting a BB thread. The model list and session controls come from the installed CLI. Run `/provider` inside `mcode` to inspect the active model configuration.
