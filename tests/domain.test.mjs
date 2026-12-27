import test from "node:test";
import assert from "node:assert/strict";
import { createDataset, randomSequence } from "../src/data.js";
import {
  rice,
  summarizePayments,
  partnerHealth,
  routePartner,
  scenario,
  guidedAnswer,
} from "../src/domain.js";
import { executeTool, validateQuestion } from "../server/agent.mjs";
import { requestAllowed } from "../server/index.mjs";
test("synthetic fixtures are deterministic and do not depend on external files", () => {
  assert.deepEqual(createDataset("payments"), createDataset("payments"));
  assert.deepEqual(createDataset("partners"), createDataset("partners"));
  assert.equal(randomSequence(7)(), randomSequence(7)());
});
test("every synthetic attempt has exactly one outcome", () => {
  for (const row of createDataset("payments"))
    assert.equal(
      row.approved + row.cardStatus + row.limit + row.risk,
      row.attempts,
    );
});
test("approval ratios use sums and distinguish count from amount", () => {
  const r = summarizePayments([
    {
      attempts: 10,
      approved: 10,
      averageAmount: 1,
      cardStatus: 0,
      limit: 0,
      risk: 0,
    },
    {
      attempts: 90,
      approved: 0,
      averageAmount: 10,
      cardStatus: 30,
      limit: 30,
      risk: 30,
    },
  ]);
  assert.equal(r.approvalRate, 0.1);
  assert.equal(r.amountApprovalRate, 10 / 910);
  assert.equal(summarizePayments([]).approvalRate, null);
});
test("RICE normalizes confidence and effort, including zero effort", () => {
  assert.equal(rice({ reach: 100, impact: 2, confidence: 0.5, effort: 4 }), 25);
  assert.equal(rice({ reach: 100, impact: 2, confidence: 0.5, effort: 0 }), 0);
});
test("growth scenario separates attribution and causality, charging all rewards", () => {
  const p = scenario(
    { adoption: 50, effect: 0 },
    "growth",
    createDataset("growth"),
  );
  assert.ok(p.attributed > 0);
  assert.equal(p.incremental, 0);
  assert.ok(p.cost > 1600);
  assert.equal(p.net, -p.cost);
});
test("payment prevention does not add attempts or exceed the eligible pool", () => {
  const rows = createDataset("payments"),
    base = summarizePayments(rows),
    p = scenario({ adoption: 100, effect: 100 }, "payments", rows);
  assert.equal(p.additionalApprovals, base.cardStatus);
  assert.ok(p.newApprovalRate <= 1);
  assert.equal(p.remainingDeclines, base.limit + base.risk);
});
test("partner model requires verified completion assumptions for savings", () => {
  const p = scenario({ adoption: 100, effect: 0 }, "partners");
  assert.equal(p.verified, 0);
  assert.equal(p.minutesSaved, 0);
  assert.equal(p.net, -p.cost);
});
test("reject invalid scenario percentages", () => {
  assert.throws(() => scenario({ adoption: -1 }));
  assert.throws(() => scenario({ effect: Infinity }));
  assert.throws(() => scenario({ effect: 101 }));
});
test("missing evidence is not interpreted as poor health", () => {
  const p = createDataset("partners");
  assert.equal(partnerHealth(p[2]).score, null);
  assert.equal(partnerHealth(p[5]).score, null);
});
test("financial integrity and authority override healthy scores", () => {
  const base = {
    ...createDataset("partners")[0],
    financialRisk: true,
    authorized: true,
  };
  assert.equal(routePartner(base, true).rule, "FINANCIAL_INTEGRITY");
  assert.equal(
    routePartner({ ...base, authorized: false }).rule,
    "AUTHORITY_REQUIRED",
  );
});
test("human support remains available for routine authorized requests", () => {
  const p = {
    ...createDataset("partners")[0],
    authorized: true,
    financialRisk: false,
  };
  assert.equal(routePartner(p, true).rule, "HUMAN_REQUEST");
});
test("agent tools reject arbitrary execution and malformed parameters", () => {
  assert.throws(() => executeTool("run_shell", "{}"));
  assert.throws(() => executeTool("get_case_summary", '{"path":"/secret"}'));
  assert.throws(() =>
    executeTool("compare_scenario", '{"adoption":101,"effect":20}'),
  );
  assert.throws(() =>
    executeTool("compare_scenario", '{"adoption":"10","effect":20}'),
  );
  assert.throws(() => validateQuestion("x"));
});
test("HTTP gate rejects cross-origin POST and rebinding hosts", () => {
  assert.equal(
    requestAllowed("POST", "127.0.0.1:4411", "http://127.0.0.1:4411", 4411),
    true,
  );
  assert.equal(
    requestAllowed("POST", "127.0.0.1:4411", "https://example.com", 4411),
    false,
  );
  assert.equal(
    requestAllowed("POST", "127.0.0.1:4411", undefined, 4411),
    false,
  );
  assert.equal(
    requestAllowed("GET", "example.com:4411", undefined, 4411),
    false,
  );
});
test("offline companion is explicitly labeled as a deterministic demonstration", () => {
  for (const kind of ["growth", "payments", "partners"]) {
    const a = guidedAnswer("What should I investigate?", kind);
    assert.equal(a.mode, "guided");
    assert.match(a.label, /no AI model called/);
    assert.equal(a.tools.length, 2);
  }
});
