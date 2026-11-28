import assert from "node:assert/strict";
import test from "node:test";
import { experimental_acpLaunchSpecSchema } from "@get-bb/plugin-sdk/provider-bridge/acp";
import register from "../server.ts";

test("thread and maintenance requests use the same MiniMax ACP launch", () => {
  let provider;
  register({ settings: { define() {} }, providers: { register(value) { provider = value; } } });
  const options = provider.deriveProviderOptions({ settings: {} });
  assert.deepEqual(options, provider.experimental_bridgeOptions);
  const launch = experimental_acpLaunchSpecSchema.parse(options.acpLaunchSpec);
  assert.deepEqual([launch.command, ...launch.args], ["mcode", "acp"]);
  assert.equal(provider.id, "minimax-code");
});

test("settings configure session launches without changing the probe", () => {
  let provider;
  register({ settings: { define() {} }, providers: { register(value) { provider = value; } } });
  const settings = { instructionsFile: "/data/my instructions.md", toolSearch: "disabled" };
  const { acpLaunchSpec } = provider.deriveProviderOptions({ settings });
  assert.deepEqual(acpLaunchSpec.args, ["acp", "--append-system-prompt-file", settings.instructionsFile]);
  assert.deepEqual(acpLaunchSpec.env, { MAVIS_MCP_TOOL_SEARCH_ENABLED: "false" });
  assert.deepEqual(provider.experimental_bridgeOptions.acpLaunchSpec.args, ["acp"]);
  assert.deepEqual(provider.reasoningLevels.map(level => level.id), ["default"]);
});
