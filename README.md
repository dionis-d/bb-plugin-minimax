# MiniMax Code for BB

Use your MiniMax Code account in a BB thread. The provider runs MCode on the thread's agent host and uses BB's shared ACP bridge for streaming replies, tool requests, model selection, resume, and forks from the latest turn.

## Get started

1. Install [MiniMax Code](https://github.com/MiniMax-AI/minimax-code#quick-start) on each machine where you want to run MiniMax threads. Open a terminal as the user running the BB host and check `mcode --version`. This plugin was developed with MCode 0.8.0 and BB 0.50.1.
2. Sign in on that machine. For a Global account, run `mcode login --region global`. For a mainland China account, run `mcode login`. Complete the browser sign-in. If you already use MCode, the plugin uses that host account.
3. Install the provider in BB.

   ```sh
   bb plugin install "git:https://github.com/dionis-d/bb-plugin-minimax.git@~0.1.0"
   ```

4. Open **New thread**, choose the agent host and **MiniMax Code CLI**, select a model, and send a message. Model calls use the account or provider configured in MCode.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| BB cannot find MCode | Run `mcode --version` on the selected host. Restart the BB host after adding MCode to PATH. |
| Sign-in or quota error | Open `mcode` on the same host and use `/status`. Check the account region and available credits. |
| Missing model | Use `/provider` inside MCode to inspect the active configuration, then reopen BB's model picker. |

## Development

Use Node.js 24.2 or newer in the 24.x line and BB 0.50.1 or later. Run `npm ci`, `npm run check`, `npm test`, and `bb plugin build`. With MCode installed, `npm run smoke` checks the real ACP connection without submitting a model prompt. Install the checkout with `bb plugin install .`.

For a signed-in session test, run `node tests/session.mjs --prompt`. This submits one short model request, checks the streamed reply, resumes the session, and forks it.

## Model and reasoning

Select a model in the thread composer. BB asks MiniMax Code for the reasoning options available for that model and variant. When discovery is unavailable, the provider offers a model default.

## Provider settings

Open the MiniMax Code plugin settings to configure new sessions.

- **Additional instructions file** appends a file on the agent host to the system prompt. Enter an absolute path accessible to the user running BB.
- **MCP tool search** inherits the MCode configuration by default. Enable or disable on-demand tool discovery for sessions launched by BB.

MCode 0.8.0 can reject an explicit non-thinking M3.1 Flash selection with "Invalid model reasoning." The M3.1 Flash thinking variant worked on the tested Windows host.
