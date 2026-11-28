import type { BbPluginApi } from "@get-bb/plugin-sdk";

export default function registerMiniMax(bb: BbPluginApi) {
  bb.settings.define({
    instructionsFile: {
      type: "string",
      label: "Additional instructions file",
      description: "Absolute path on the agent host. MCode appends this file to its system prompt when a session starts.",
      default: "",
    },
    toolSearch: {
      type: "select",
      label: "MCP tool search",
      description: "Enable or disable on-demand discovery of MCP tools for new MCode sessions.",
      options: ["inherit", "enabled", "disabled"],
      experimental_optionLabels: { inherit: "Use MCode settings", enabled: "Enabled", disabled: "Disabled" },
      default: "inherit",
    },
  });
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
    deriveProviderOptions({ settings }) {
      const args = [...bridgeOptions.acpLaunchSpec.args];
      const env: Record<string, string> = {};
      const file = settings.instructionsFile;
      if (typeof file === "string" && file.trim()) {
        args.push("--append-system-prompt-file", file.trim());
      }
      if (settings.toolSearch === "enabled" || settings.toolSearch === "disabled") {
        env.MAVIS_MCP_TOOL_SEARCH_ENABLED = String(settings.toolSearch === "enabled");
      }
      return { ...bridgeOptions, acpLaunchSpec: { ...bridgeOptions.acpLaunchSpec, args, env } };
    },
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
      // The SDK requires a coarse capability even for ACP-native catalogs.
      reasoningLevels: ["none"],
    },
    reasoningLevels: [{ id: "default", label: "Model default" }],
    composerActions: [],
    models: { fallback: [], scope: "workspace" },
  });
}
