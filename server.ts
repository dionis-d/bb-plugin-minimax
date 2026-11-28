import type { BbPluginApi } from "@get-bb/plugin-sdk";

export default function registerMiniMax(bb: BbPluginApi) {
  const bridgeOptions = {
    acpDialect: "acp",
    parameterizedModelPicker: true,
    acpLaunchSpec: {
      displayName: "MiniMax Code CLI",
      command: "mcode",
      args: ["acp"],
      env: {},
    },
  };

  bb.providers.register({
    id: "minimax-code",
    family: "minimax",
    displayName: "MiniMax Code CLI",
    icon: "Terminal",
    strings: {
      signInHint: "On the agent host, run mcode login --region global for a Global account or mcode login for a mainland China account.",
      expiredHint: "Sign in again with mcode login using your account region, then retry.",
      installUrl: "https://github.com/MiniMax-AI/minimax-code#quick-start",
    },
    experimental_bridgeOptions: bridgeOptions,
    deriveProviderOptions: () => bridgeOptions,
    experimental_visibility: "always",
    maintenance: { health: true, usage: false, installation: false },
    capabilities: {
      supportsServiceTier: false,
      supportsNativeUserQuestion: false,
      supportsManualCompaction: false,
      supportsThreadArchive: false,
      supportsThreadRename: false,
      fork: "tip",
      permissionModes: ["accept-edits", "full"],
      reasoningLevels: ["low", "medium", "high"],
    },
    composerActions: [],
    models: { fallback: [], scope: "workspace" },
  });
}
