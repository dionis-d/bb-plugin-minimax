import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { experimental_createBridgeJsonRpcTestHarness } from "@get-bb/plugin-sdk/provider-bridge/testing";
import { experimental_providerBridge as bridge } from "../host.ts";
import register from "../server.ts";

let provider;
register({ settings: { define() {} }, providers: { register(value) { provider = value; } } });
const cwd = join(process.cwd(), "dist", "smoke-workspace");
await mkdir(cwd, { recursive: true });
const io = experimental_createBridgeJsonRpcTestHarness(line => bridge.handleLine(line));
const options = {
  providerOptions: provider.experimental_bridgeOptions,
  permissionMode: "accept-edits",
  permissionScope: "workspace",
  permissionEscalation: "ask",
  approvalReviewer: "user",
};
const threadId = "minimax-smoke";
const params = { threadId, cwd, instructionMode: "append", options };
let sequence = 0;

async function request(method, params) {
  const id = ++sequence;
  io.sendRequest(id, method, params);
  const deadline = Date.now() + 90000;
  while (!io.hasResponse(id)) {
    if (Date.now() > deadline) throw new Error(method + " timed out");
    await delay(100);
  }
  const reply = io.messages.find(message => message.id === id);
  assert.ok(!reply.error, method + ": " + reply.error?.message);
  return reply.result;
}

async function release(threadId, providerThreadId) {
  await request("thread/stop", { threadId, providerThreadId, intent: "release", activeTurnId: null });
}

async function checkReply(providerThreadId) {
  await request("turn/start", {
    threadId, providerThreadId, options, clientRequestId: "creq_23456789ab",
    input: [{ type: "text", text: "Reply with exactly MINIMAX_OK. Do not use tools." }],
  });
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    const deltas = io.messages.filter(m => m.method === "thread/delta").flatMap(m => m.params.deltas);
    if (deltas.some(delta => delta.kind === "turn.boundary")) {
      const text = deltas.filter(delta => delta.channel === "agentMessage").map(delta => delta.text).join("");
      assert.match(text, /MINIMAX_OK/);
      return;
    }
    await delay(100);
  }
  throw new Error("Timed out waiting for the MiniMax turn to finish.");
}

let session;
try {
  const model = process.env.MINIMAX_SMOKE_MODEL;
  if (model) {
    const catalog = await request("model/list", { cwd, providerOptions: options.providerOptions });
    const selected = catalog.models.find(entry => entry.id === model);
    assert.equal(selected?.reasoningDiscovery, "known", "MCode must report reasoning for the selected model");
    options.model = model;
    if (selected.supportedReasoningEfforts.length) {
      assert.ok(selected.supportedReasoningEfforts.some(option => option.reasoningEffort === selected.defaultReasoningEffort));
      options.reasoningLevel = process.env.MINIMAX_SMOKE_EFFORT ?? selected.defaultReasoningEffort;
      assert.ok(selected.supportedReasoningEfforts.some(option => option.reasoningEffort === options.reasoningLevel));
    }
  }
  const start = await request("thread/start", params);
  session = start.providerThreadId;
  assert.ok(start.sessionRestorable);
  if (process.argv.includes("--prompt")) await checkReply(session);
  await release(threadId, session);
  const restored = await request("thread/resume", { ...params, providerThreadId: session });
  assert.equal(restored.providerThreadId, session);
  const fork = await request("thread/fork", { ...params, threadId: "fork", sourceProviderThreadId: session });
  assert.notEqual(fork.providerThreadId, session);
  await release("fork", fork.providerThreadId);
} finally {
  try {
    if (session) await release(threadId, session);
  } finally {
    io.restore();
  }
}
console.log("MiniMax session start, resume, and fork passed.");
