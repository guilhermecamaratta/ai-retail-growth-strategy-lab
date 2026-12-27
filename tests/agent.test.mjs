import test from "node:test";
import assert from "node:assert/strict";
import { answerQuestion } from "../server/agent.mjs";
test("live agent uses server-only authorization and returns read-only tool evidence", async () => {
  const before = {
    fetch: globalThis.fetch,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
  };
  let calls = 0;
  process.env.OPENAI_API_KEY = "unit-test-placeholder";
  process.env.OPENAI_MODEL = "test-model";
  globalThis.fetch = async (url, init) => {
    calls++;
    assert.equal(String(url), "https://api.openai.com/v1/chat/completions");
    assert.equal(init.headers.Authorization, "Bearer unit-test-placeholder");
    assert.ok(!init.body.includes("unit-test-placeholder"));
    const body = JSON.parse(init.body);
    assert.equal(body.tools.length, 2);
    if (calls === 1)
      return Response.json({
        choices: [
          {
            message: {
              role: "assistant",
              content: null,
              tool_calls: [
                {
                  id: "call-1",
                  type: "function",
                  function: { name: "get_case_summary", arguments: "{}" },
                },
              ],
            },
          },
        ],
      });
    assert.equal(body.messages.at(-1).role, "tool");
    assert.equal(
      JSON.parse(body.messages.at(-1).content).provenance,
      "synthetic",
    );
    return Response.json({
      choices: [
        {
          message: {
            role: "assistant",
            content:
              "This synthetic example supports an investigation, not a causal conclusion.",
          },
        },
      ],
    });
  };
  try {
    const answer = await answerQuestion("Explain the study metrics.");
    assert.equal(answer.mode, "live");
    assert.equal(answer.tools[0].name, "get_case_summary");
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = before.fetch;
    for (const [n, v] of [
      ["OPENAI_API_KEY", before.key],
      ["OPENAI_MODEL", before.model],
    ]) {
      if (v === undefined) delete process.env[n];
      else process.env[n] = v;
    }
  }
});
test("provider failures never echo the response payload", async () => {
  const before = {
    fetch: globalThis.fetch,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
  };
  process.env.OPENAI_API_KEY = "unit-test-placeholder";
  process.env.OPENAI_MODEL = "test-model";
  globalThis.fetch = async () =>
    new Response("sensitive-provider-payload", { status: 401 });
  try {
    await assert.rejects(
      () => answerQuestion("Explain the study metrics."),
      (e) => !e.message.includes("sensitive-provider-payload"),
    );
  } finally {
    globalThis.fetch = before.fetch;
    for (const [n, v] of [
      ["OPENAI_API_KEY", before.key],
      ["OPENAI_MODEL", before.model],
    ]) {
      if (v === undefined) delete process.env[n];
      else process.env[n] = v;
    }
  }
});
