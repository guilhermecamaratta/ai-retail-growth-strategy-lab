import config from "./config.json" with { type: "json" };
import { dataset, createDataset } from "./data.js";
export const percent = (n) => `${(n * 100).toFixed(1)}%`;
export const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const count = (n) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
export const divide = (a, b) => (b > 0 ? a / b : null);
export function rice(row) {
  return row.effort > 0
    ? (row.reach * row.impact * row.confidence) / row.effort
    : 0;
}
export function summarizePayments(rows) {
  const totals = rows.reduce(
    (a, r) => ({
      attempts: a.attempts + r.attempts,
      approved: a.approved + r.approved,
      amount: a.amount + r.attempts * r.averageAmount,
      approvedAmount: a.approvedAmount + r.approved * r.averageAmount,
      cardStatus: a.cardStatus + r.cardStatus,
      limit: a.limit + r.limit,
      risk: a.risk + r.risk,
    }),
    {
      attempts: 0,
      approved: 0,
      amount: 0,
      approvedAmount: 0,
      cardStatus: 0,
      limit: 0,
      risk: 0,
    },
  );
  return {
    ...totals,
    declined: totals.attempts - totals.approved,
    approvalRate: divide(totals.approved, totals.attempts),
    amountApprovalRate: divide(totals.approvedAmount, totals.amount),
  };
}
export function partnerHealth(row) {
  if (row.stale || row.matureCases < 10)
    return {
      score: null,
      label: row.stale ? "Evidence stale" : "Insufficient history",
    };
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          (100 * (row.unresolved * 0.65 + row.repeats * 0.35)) /
            row.matureCases,
      ),
    ),
  );
  return {
    score,
    label: score >= 85 ? "Stable" : score >= 70 ? "Watch" : "Needs review",
  };
}
export function routePartner(row, humanRequested = false) {
  if (!row.authorized)
    return {
      route: "Verify access",
      rule: "AUTHORITY_REQUIRED",
      reason:
        "Access must be confirmed before a contract or account is discussed.",
      owner: "Support",
    };
  if (row.financialRisk)
    return {
      route: "Financial review",
      rule: "FINANCIAL_INTEGRITY",
      reason:
        "A financial exception overrides every health signal. No payment or contract is changed.",
      owner: "Finance + Support",
    };
  if (humanRequested)
    return {
      route: "Human support",
      rule: "HUMAN_REQUEST",
      reason:
        "The partner requested a person. Preserve that choice and the current context.",
      owner: "Support",
    };
  const h = partnerHealth(row);
  if (h.score === null)
    return {
      route: "Verify evidence",
      rule: "EVIDENCE_REQUIRED",
      reason:
        "Do not interpret missing or stale evidence as poor partner health.",
      owner: "Operations",
    };
  return {
    route: "Assisted clarification",
    rule: "OPERATOR_CONFIRMATION",
    reason:
      "An operator reviews the approved explanation before sharing it. The score grants no execution authority.",
    owner: "Partner success",
  };
}
export function scenario(raw = {}, kind = config.kind, rows = dataset) {
  const adoption = Number(raw.adoption ?? 35) / 100,
    effect = Number(raw.effect ?? 25) / 100;
  if (
    !Number.isFinite(adoption) ||
    !Number.isFinite(effect) ||
    adoption < 0 ||
    adoption > 1 ||
    effect < 0 ||
    effect > 1
  )
    throw new Error("Scenario inputs must be percentages between 0 and 100.");
  if (kind === "growth") {
    const eligible = 6000,
      attributed = eligible * adoption * 0.18,
      incremental = attributed * effect,
      reward = attributed * 9,
      contribution = incremental * 62,
      cost = reward + 1600;
    return {
      eligible,
      attributed,
      incremental,
      cost,
      contribution,
      net: contribution - cost,
      roi: (contribution - cost) / cost,
      breakEvenIncrementality: attributed > 0 ? cost / (attributed * 62) : null,
      adoption,
      effect,
    };
  }
  if (kind === "payments") {
    const base = summarizePayments(rows),
      recoverable = base.cardStatus * adoption,
      additionalApprovals = recoverable * effect;
    return {
      additionalApprovals,
      baseline: base.approvalRate,
      newApprovalRate: base.attempts
        ? (base.approved + additionalApprovals) / base.attempts
        : null,
      remainingDeclines: base.declined - additionalApprovals,
      cost: 2200 + additionalApprovals * 0.12,
      adoption,
      effect,
    };
  }
  const monthlyCases = 850,
    eligible = monthlyCases * 0.46,
    assisted = eligible * adoption,
    verified = assisted * effect,
    minutesSaved = verified * 18,
    cost = 2600,
    savings = (minutesSaved / 60) * 32;
  return {
    monthlyCases,
    eligible,
    assisted,
    verified,
    minutesSaved,
    cost,
    savings,
    net: savings - cost,
    roi: (savings - cost) / cost,
    adoption,
    effect,
  };
}
export function snapshot(kind = config.kind, rows = createDataset(kind)) {
  if (kind === "growth") {
    const visits = rows.reduce((s, r) => s + r.visits, 0),
      buyers = rows.reduce((s, r) => s + r.buyers, 0),
      spend = rows.reduce((s, r) => s + r.spend, 0);
    return {
      kind,
      provenance: "synthetic",
      visits,
      buyers,
      spend,
      conversionRate: buyers / visits,
      blendedCAC: spend / buyers,
      channels: rows
        .map((r) => ({
          ...r,
          rice: rice(r),
          conversionRate: r.buyers / r.visits,
          cac: r.spend / r.buyers,
        }))
        .sort((a, b) => b.rice - a.rice),
    };
  }
  if (kind === "payments")
    return {
      kind,
      provenance: "synthetic",
      ...summarizePayments(rows),
      merchants: [...new Set(rows.map((r) => r.merchant))].map((name) => ({
        name,
        ...summarizePayments(rows.filter((r) => r.merchant === name)),
      })),
      months: [1, 2, 3, 4, 5, 6].map((month) => ({
        month,
        ...summarizePayments(rows.filter((r) => r.month === month)),
      })),
    };
  return {
    kind,
    provenance: "synthetic",
    partners: rows.length,
    cases: rows.reduce((s, r) => s + r.tickets, 0),
    financialExceptions: rows.filter((r) => r.financialRisk).length,
    evidenceGaps: rows.filter((r) => partnerHealth(r).score === null).length,
    profiles: rows.map((r) => ({
      ...r,
      health: partnerHealth(r),
      routing: routePartner(r),
    })),
  };
}
export function toolResult(name, args = {}, kind = config.kind) {
  if (name === "get_case_summary") return snapshot(kind);
  if (name === "compare_scenario")
    return {
      ...scenario(args, kind),
      status: "illustrative scenario; not a forecast or a measured result",
    };
  throw new Error("Tool not allowed.");
}
export function guidedAnswer(question, kind = config.kind) {
  const s = snapshot(kind),
    p = scenario({}, kind);
  const text =
    kind === "growth"
      ? `The synthetic workspace has ${count(s.buyers)} buyers across ${s.channels.length} channels. The highest illustrative RICE score belongs to ${s.channels[0].name}. At 35% participation and 25% causal incrementality, the referral model estimates ${count(p.incremental)} incremental buyers and ${money(p.net)} net contribution. Attributed conversions are not proof of causality: use a randomized holdout and margin guardrails before scaling.`
      : kind === "payments"
        ? `Synthetic approval is ${percent(s.approvalRate)} across ${count(s.attempts)} attempts. Card-status declines account for ${count(s.cardStatus)} attempts. The default prevention scenario estimates ${count(p.additionalApprovals)} additional approvals, subject to its assumed coverage and effectiveness. This is a scenario, not observed uplift. Segment merchants and channels before proposing a cause; keep fraud guardrails and avoid indiscriminate retries.`
        : `The synthetic workspace includes ${s.partners} partners and ${s.cases} support cases. ${s.evidenceGaps} partner profiles have insufficient or stale evidence, and ${s.financialExceptions} has a financial exception. Financial integrity and access checks override health scores. The default model estimates ${count(p.verified)} verified completions; a suggested route is not a verified outcome or permission to change a contract.`;
  return {
    answer: text,
    mode: "guided",
    label: "Guided analysis — deterministic demonstration, no AI model called",
    tools: [
      { name: "get_case_summary", result: s },
      { name: "compare_scenario", result: p },
    ],
  };
}
