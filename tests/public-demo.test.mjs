import test from "node:test";
import assert from "node:assert/strict";
import { publicDemoAnswer } from "../src/public-demo.js";

test("public demo produces a guided response without any network call", () => {
  const original = globalThis.fetch;
  globalThis.fetch = () => {
    throw new Error("The public demo must not make network requests.");
  };
  try {
    const response = publicDemoAnswer("Explain the study metrics.");
    assert.equal(response.mode, "guided");
    assert.match(response.label, /no AI model called/);
    assert.equal(response.tools.length, 2);
  } finally {
    globalThis.fetch = original;
  }
});
test("public demo validates question bounds before analysis", () => {
  assert.throws(() => publicDemoAnswer("a"));
  assert.throws(() => publicDemoAnswer("a".repeat(1201)));
  assert.throws(() => publicDemoAnswer({ question: "not a string" }));
});
