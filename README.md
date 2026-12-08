# MiniMax Code for BB

[![Release](https://img.shields.io/github/v/release/dionis-d/bb-plugin-minimax?label=release)](https://github.com/dionis-d/bb-plugin-minimax/releases/latest)
[![Plugin checks](https://github.com/dionis-d/bb-plugin-minimax/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/dionis-d/bb-plugin-minimax/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Use your MiniMax Code account in BB threads. Stream replies, review tool requests, and choose from the models and reasoning levels available on your agent host. Resume a conversation later or fork it to explore a different approach.

## Quick start

1. Install [MiniMax Code](https://github.com/MiniMax-AI/minimax-code#quick-start) 0.8.3 or later on the machine where the thread will run. Check `mcode --version` as the user running BB. Run `mcode update` to update an older installation.
2. Sign in on that machine. Run `mcode login --region global` for a Global account or `mcode login` for a mainland China account. BB uses the existing sign-in if you already use MCode.
3. Install the provider.

   ```sh
   bb plugin install "git:https://github.com/dionis-d/bb-plugin-minimax.git@~0.1.0"
   ```

4. Open **New thread**, choose **MiniMax Code CLI** and select a model. Usage counts against the account or API provider configured in MCode.

## Models and reasoning

BB opens an ACP session using the host's active MCode account and reads its model catalog. Each entry carries the reasoning efforts for that model and variant. Models with fixed reasoning have no effort choices. Run `bb provider models minimax-code` to inspect your catalog.

![MiniMax model picker in BB with M3 selected](assets/screenshots/model-picker.png)

<details>
<summary>View the CLI model catalog</summary>

![BB showing four MiniMax model variants, with M3 thinking selected as the host default](assets/models.png)

</details>

## Plugin settings

Both settings are optional and apply when a MiniMax session starts. The configured model receives the contents of the additional instructions file. Keep credentials and private keys out of that file.

![MiniMax plugin settings showing the additional instructions file and MCP tool search controls](assets/screenshots/plugin-settings.png)

| Setting | When to use it |
| --- | --- |
| **Additional instructions file** | Give every new session the same instructions. For example, enter `C:\dev\instructions.md` on a Windows host to append that file to the system prompt. Leave it blank for normal MCode behavior. |
| **MCP tool search** | Controls how MCode discovers tools from connected MCP servers. **Use MCode settings** inherits your CLI configuration. **Enabled** allows on-demand discovery. **Disabled** turns off on-demand discovery. |

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| BB cannot find MCode | Run `mcode --version` on the selected host. Restart the BB host after changing PATH. |
| Sign-in or quota error | Open `mcode` on the host and run `/status` to check your account, region and available credits. |
| A model is missing | Use `/provider` in MCode to inspect the active configuration, then reopen the BB model picker. |
| An older thread reports `Invalid model reasoning` or `Model selection is not advertised` | Run `mcode update` on the host. Reopen the picker and select the model again to replace the thread's legacy model ID. |

## Development

Use Node.js 24.2 or later in the 24.x line and BB 0.51.0 or later.

```sh
npm ci
npm run check
npm test
bb plugin build
```

With MCode installed, run `npm run smoke` to check the ACP connection. With a signed-in account, `node tests/session.mjs --prompt` sends one short model request and checks streaming, resume and fork. Use `bb plugin install .` to try a local checkout.

## Contributors

Thanks to Artsiom Marozau ([@MarozauArtsiom](https://github.com/MarozauArtsiom)) for fixing thread creation when a user selects a reasoning effort such as `high`. The fix shipped in v0.1.6. [PR #4](https://github.com/dionis-d/bb-plugin-minimax/pull/4)
