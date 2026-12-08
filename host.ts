import { statSync } from "node:fs";
import { homedir } from "node:os";
import { win32 } from "node:path";
import type { AvailableModel } from "@get-bb/plugin-sdk/provider-bridge";
import {
  experimental_acpProviderBridge as bridge,
  experimental_registerAcpDialect,
} from "@get-bb/plugin-sdk/provider-bridge/acp";
import { z } from "zod";

const modelEntry = z.object({
  modelId: z.string(),
  _meta: z.object({
    "minimax-code/model": z.object({
      thinking: z.object({
        effortOptions: z.array(z.string().min(1)).optional(),
        defaultEffort: z.string().optional(),
      }).optional(),
    }),
  }),
});

type ModelSupport = Pick<AvailableModel, "reasoningDiscovery" | "supportedReasoningEfforts" | "defaultReasoningEffort"> & {
  supportedServiceTiers: NonNullable<AvailableModel["supportedServiceTiers"]>;
};

export function miniMaxModelSupport(models: unknown) {
  const catalog = z.object({ availableModels: z.array(z.unknown()) }).safeParse(models);
  if (!catalog.success) {
    throw new Error("MiniMax Code 0.8.3 or later is required for account model discovery. Run mcode update on the agent host and reopen the model picker.");
  }
  const support = new Map<string, ModelSupport>();
  for (const entry of catalog.data.availableModels) {
    const parsed = modelEntry.safeParse(entry);
    if (!parsed.success) continue; // The bridge can query the selected model's live config options.
    const { thinking } = parsed.data._meta["minimax-code/model"];
    const efforts = [...new Set(thinking?.effortOptions)];
    const defaultEffort = thinking?.defaultEffort;
    support.set(parsed.data.modelId, {
      reasoningDiscovery: "known",
      supportedReasoningEfforts: efforts.map(value => ({ reasoningEffort: value, description: value })),
      defaultReasoningEffort: defaultEffort && efforts.includes(defaultEffort) ? defaultEffort : efforts[0] ?? "default",
      supportedServiceTiers: [],
    });
  }
  return support;
}

experimental_registerAcpDialect({ id: "minimax-code", modelSupportFromSessionModels: miniMaxModelSupport });

export function windowsMcodePath(searchPath: string, home: string, isFile: (path: string) => boolean) {
  const installerBin = win32.join(home, ".minimax-code", "bin");
  const directories = [...searchPath.split(";"), installerBin];
  for (const entry of directories) {
    const directory = entry.replace(/^"(.*)"$/, "$1");
    if (!/^(?:[a-z]:[\\/]|\\\\[^\\]+\\[^\\]+)/i.test(directory)) continue;
    for (const name of ["mcode.exe", "mcode.cmd", "mcode.bat"]) {
      const candidate = win32.join(directory, name);
      if (isFile(candidate)) return candidate;
    }
  }
  // An absolute missing path lets BB report a missing installation safely.
  return win32.join(installerBin, "mcode.cmd");
}

function bindHostLauncher(line: string) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return line; // The bridge handles malformed protocol messages.
  }
  const params = message?.params;
  const specs = [params?.providerOptions?.acpLaunchSpec, params?.options?.providerOptions?.acpLaunchSpec];
  let changed = false;
  for (const spec of specs) {
    if (!spec || typeof spec !== "object" || Array.isArray(spec)) continue;
    spec.command = windowsMcodePath(process.env.PATH ?? "", homedir(), path => {
      try {
        return statSync(path).isFile();
      } catch {
        return false;
      }
    });
    // Windows command shims can launch Node by name.
    spec.env = { ...spec.env, NoDefaultCurrentDirectoryInExePath: "1" };
    changed = true;
  }
  return changed ? JSON.stringify(message) : line;
}

export const experimental_providerBridge = {
  ...bridge,
  handleLine(line: string) {
    bridge.handleLine(process.platform === "win32" ? bindHostLauncher(line) : line);
  },
};
