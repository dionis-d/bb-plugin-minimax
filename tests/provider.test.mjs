import assert from "node:assert/strict";
import test from "node:test";
import { experimental_acpLaunchSpecSchema } from "@get-bb/plugin-sdk/provider-bridge/acp";
import register from "../server.ts";

test("thread and maintenance requests use the same MiniMax ACP launch", () => {
  let provider;
  register({ providers: { register(value) { provider = value; } } });
  const options = provider.deriveProviderOptions({});
  assert.deepEqual(options, provider.experimental_bridgeOptions);
  const launch = experimental_acpLaunchSpecSchema.parse(options.acpLaunchSpec);
  assert.deepEqual([launch.command, ...launch.args], ["mcode", "acp"]);
  assert.equal(provider.id, "minimax-code");
});
