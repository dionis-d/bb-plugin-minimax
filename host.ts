import { statSync } from "node:fs";
import { homedir } from "node:os";
import { win32 } from "node:path";
import { experimental_acpProviderBridge as bridge } from "@get-bb/plugin-sdk/provider-bridge/acp";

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
