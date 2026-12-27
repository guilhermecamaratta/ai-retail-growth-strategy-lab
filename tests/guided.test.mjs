import test from "node:test";
import assert from "node:assert/strict";
import { guide, suggestions } from "../src/lib/guided.js";
import { GUIDED_LABEL } from "../src/lib/guided-core.js";
import { askAnalyst } from "../src/lib/runtime.js";
import { toolkit } from "../src/lib/tools.js";
import { example } from "./examples.mjs";

test("every suggested question gets its own calculated answer", () => {
  const answers = suggestions.map(guide);
  assert.equal(
    new Set(answers.map((item) => item.answer)).size,
    suggestions.length,
  );
  for (const item of answers) {
    assert.equal(item.mode, "guided");
    assert.equal(item.label, GUIDED_LABEL);
    assert.ok(item.tools.length > 0);
    for (const tool of item.tools)
      assert.deepEqual(tool.result, toolkit.call(tool.name, tool.args));
    assert.doesNotMatch(item.answer, /undefined|NaN|\[object/);
  }
});

test("numbers in the question change the result", () => {
  const [first, second] = example.questions.map(guide);
  assert.deepEqual(first.tools[0].args, example.parsed);
  assert.notEqual(first.answer, second.answer);
});

test("the guided analyst says so when no rule matches", () => {
  const item = guide("Tell me a story about the sea");
  assert.equal(item.tools.length, 0);
  assert.match(item.answer, /only answers with calculations/);
});

test("requests for an action are answered with the read-only limit", () => {
  assert.match(guide(example.action).answer, /read-only/);
});

test("questions that are too short or too long are refused", () => {
  assert.throws(() => guide("hi"));
  assert.throws(() => guide("a".repeat(1201)));
});

test("the public build answers without any network request", async () => {
  const saved = globalThis.fetch;
  globalThis.__PUBLIC_DEMO__ = true;
  globalThis.fetch = () => assert.fail("The public demo used the network.");
  try {
    const { askAnalyst: ask } = await import("../src/lib/runtime.js?public");
    assert.equal((await ask(suggestions[0])).mode, "guided");
  } finally {
    globalThis.fetch = saved;
    delete globalThis.__PUBLIC_DEMO__;
  }
  assert.equal(typeof askAnalyst, "function");
});
