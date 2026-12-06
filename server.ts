import type { BbPluginApi } from "@get-bb/plugin-sdk";

export default function registerMiniMax(bb: BbPluginApi) {
  bb.settings.define({
    instructionsFile: {
      type: "string",
      label: "Additional instructions file",
      description: "Give new sessions shared instructions. Enter the full path to a text file on the agent host, or leave blank.",
      default: "",
    },
    toolSearch: {
      type: "select",
      label: "MCP tool search",
      description: "Let new sessions look up tools from connected MCP servers as needed. Use MCode settings follows your CLI configuration.",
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
    icon: "./assets/minimax.svg",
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
      // The SDK requires a coarse capability even for ACP-native catalogs. BB
      // validates a thread's reasoning level against this list when the thread is
      // created, without consulting the model's discovered efforts, so list the
      // standard levels the MCode catalog can report.
      reasoningLevels: ["none", "low", "medium", "high", "xhigh", "max"],
    },
    reasoningLevels: [{ id: "default", label: "Model default" }],
    composerActions: [],
    models: { fallback: [], scope: "workspace" },
  });
}
