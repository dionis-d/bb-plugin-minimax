import assert from "node:assert/strict";
import { experimental_probeAcpAgent } from "@get-bb/plugin-sdk/provider-bridge/acp";
import register from "../server.ts";

let provider;
register({ settings: { define() {} }, providers: { register(value) { provider = value; } } });
const result = await experimental_probeAcpAgent({
  ...provider.experimental_bridgeOptions.acpLaunchSpec,
  cwd: process.cwd(),
  timeoutMs: 45000,
});
assert.ok(result.reachable, result.reason);
assert.equal(result.fork, true, "This MCode release must support ACP session forks");
console.log("BB reached MiniMax Code and verified ACP fork support.");
