import test from "node:test";
import assert from "node:assert/strict";
import {
  answerQuestion,
  executeTool,
  liveConfiguration,
} from "../server/agent.mjs";
import { requestAllowed } from "../server/index.mjs";
import { toolkit } from "../src/lib/tools.js";
import { example } from "./examples.mjs";

const placeholder = "unit-test-placeholder";
// Replaces the network and the environment for one test, then restores both.
async function withProvider(respond, run) {
  const saved = {
    fetch: globalThis.fetch,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
  };
  process.env.OPENAI_API_KEY = placeholder;
  process.env.OPENAI_MODEL = "test-model";
  globalThis.fetch = respond;
  try {
    await run();
  } finally {
    globalThis.fetch = saved.fetch;
    for (const [name, value] of [
      ["OPENAI_API_KEY", saved.key],
      ["OPENAI_MODEL", saved.model],
    ])
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
  }
}
const reply = (message) =>
  Response.json({ choices: [{ message: { role: "assistant", ...message } }] });
const toolCall = (name, args) => ({
  content: null,
  tool_calls: [
    {
      id: "call-1",
      type: "function",
      function: { name, arguments: JSON.stringify(args) },
    },
  ],
});

test("the live analyst sends only the allowlisted tools and returns their evidence", async () => {
  const bodies = [];
  await withProvider(
    async (url, init) => {
      assert.equal(String(url), "https://api.openai.com/v1/chat/completions");
      assert.equal(init.headers.Authorization, `Bearer ${placeholder}`);
      assert.ok(!init.body.includes(placeholder));
      bodies.push(JSON.parse(init.body));
      return bodies.length === 1
        ? reply(toolCall(example.tool, example.args))
        : reply({ content: "A synthetic observation, not a conclusion." });
    },
    async () => {
      const answer = await answerQuestion("Explain the study figures.");
      assert.equal(answer.mode, "live");
      assert.equal(answer.tools[0].name, example.tool);
      assert.deepEqual(
        answer.tools[0].result,
        toolkit.call(example.tool, example.args),
      );
    },
  );
  assert.equal(bodies.length, 2);
  assert.deepEqual(
    bodies[0].tools.map((tool) => tool.function.name),
    toolkit.names,
  );
  assert.equal(bodies[0].tool_choice, "required");
  assert.equal(bodies[1].messages.at(-1).role, "tool");
});

test("a tool that is not on the list is rejected and never runs", async () => {
  let round = 0;
  await withProvider(
    async () =>
      (round += 1) === 1
        ? reply(toolCall("send_message", { to: "someone" }))
        : reply({ content: "That action is not available." }),
    async () => {
      const answer = await answerQuestion("Send a message to someone.");
      assert.match(answer.tools[0].result.error, /Rejected/);
    },
  );
});

test("the live analyst stops after a fixed number of tool rounds", async () => {
  let rounds = 0;
  await withProvider(
    async () => {
      rounds += 1;
      return reply(toolCall(example.tool, example.args));
    },
    () =>
      assert.rejects(
        answerQuestion("Explain the study figures."),
        /bounded tool limit/,
      ),
  );
  assert.equal(rounds, 4);
});

test("provider errors never show the provider's response or the key", async () => {
  await withProvider(
    async () => new Response("private-provider-detail", { status: 401 }),
    () =>
      assert.rejects(answerQuestion("Explain the study figures."), (error) => {
        assert.ok(!error.message.includes("private-provider-detail"));
        assert.ok(!error.message.includes(placeholder));
        return true;
      }),
  );
});

test("tool arguments are validated before anything is calculated", () => {
  assert.throws(() => executeTool("unknown_tool", "{}"), /not allowed/);
  assert.throws(() => executeTool(example.tool, '{"extra":1}'));
  assert.throws(() => executeTool(example.limited, "{}"), /Missing/);
  assert.throws(() =>
    executeTool(
      example.limited,
      JSON.stringify({ ...example.limitedArgs, [example.limitedKey]: 101 }),
    ),
  );
  assert.throws(() =>
    executeTool(
      example.limited,
      JSON.stringify({ ...example.limitedArgs, [example.limitedKey]: "50" }),
    ),
  );
});

test("live mode needs both variables and a plain model name", () => {
  assert.equal(liveConfiguration({}), null);
  assert.equal(liveConfiguration({ OPENAI_API_KEY: "x" }), null);
  assert.throws(() =>
    liveConfiguration({ OPENAI_API_KEY: "x", OPENAI_MODEL: "bad name" }),
  );
});

test("the local server accepts only same-origin requests from this computer", () => {
  const port = 4400;
  const host = `127.0.0.1:${port}`;
  assert.ok(requestAllowed("POST", host, `http://${host}`, port));
  assert.ok(requestAllowed("GET", host, undefined, port));
  assert.ok(!requestAllowed("POST", host, "https://example.com", port));
  assert.ok(!requestAllowed("POST", host, undefined, port));
  assert.ok(!requestAllowed("GET", "example.com", undefined, port));
});
