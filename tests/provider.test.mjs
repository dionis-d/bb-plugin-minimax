import assert from "node:assert/strict";
import test from "node:test";
import { experimental_acpLaunchSpecSchema } from "@get-bb/plugin-sdk/provider-bridge/acp";
import register from "../server.ts";
import { miniMaxModelSupport, windowsMcodePath } from "../host.ts";

test("Windows launchers come from absolute host directories", () => {
  const home = "C:\\Users\\tester";
  const bin = "D:\\Program Files\\MCode";
  const checked = [];
  const command = windowsMcodePath(`.;bin;;C:relative;\\local;"${bin}"`, home, path => {
    checked.push(path);
    return path.endsWith(".cmd");
  });
  assert.equal(command, bin + "\\mcode.cmd");
  assert.deepEqual(checked, [bin + "\\mcode.exe", command]);
  assert.equal(windowsMcodePath("", home, () => false), home + "\\.minimax-code\\bin\\mcode.cmd");
});

test("thread and maintenance requests use the same MiniMax ACP launch", () => {
  let provider;
  register({ settings: { define() {} }, providers: { register(value) { provider = value; } } });
  const options = provider.deriveProviderOptions({ settings: {} });
  assert.deepEqual(options, provider.experimental_bridgeOptions);
  const launch = experimental_acpLaunchSpecSchema.parse(options.acpLaunchSpec);
  assert.deepEqual([launch.command, ...launch.args], ["mcode", "acp"]);
  assert.equal(provider.id, "minimax-code");
  assert.equal(options.acpDialect, "minimax-code");
  assert.deepEqual(provider.models.fallback, []);
  for (const level of ["low", "medium", "high", "xhigh", "max"]) {
    assert.ok(provider.capabilities.reasoningLevels.includes(level));
  }
});

test("the picker gets each model's own advertised efforts and default", () => {
  const model = (modelId, thinking) => ({ modelId, _meta: { "minimax-code/model": { thinking } } });
  const catalog = miniMaxModelSupport({ availableModels: [
    model("provider/flash", { effortOptions: ["default", "high"], defaultEffort: "high" }),
    model("provider/m3#thinking", { mode: "switchable" }),
    model("custom/fixed"),
    { modelId: "without-metadata" },
  ] });
  assert.deepEqual([...catalog.keys()], ["provider/flash", "provider/m3#thinking", "custom/fixed"]);
  assert.deepEqual(catalog.get("provider/flash").supportedReasoningEfforts.map(e => e.reasoningEffort), ["default", "high"]);
  assert.equal(catalog.get("provider/flash").defaultReasoningEffort, "high");
  for (const id of ["provider/m3#thinking", "custom/fixed"]) {
    assert.equal(catalog.get(id).reasoningDiscovery, "known");
    assert.deepEqual(catalog.get(id).supportedReasoningEfforts, []);
  }
  assert.equal(miniMaxModelSupport({ availableModels: [] }).size, 0);
  assert.throws(() => miniMaxModelSupport(undefined), /mcode update/);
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
