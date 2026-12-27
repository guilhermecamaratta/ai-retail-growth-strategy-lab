import { channels, history, PERIODS } from "../data/dataset.js";

export const OWNED_TARGET = 0.45;
export const CONCENTRATION_LIMIT = 0.3;
export const RATIO_THRESHOLD = 10;
export const HURDLE = 0.25;

export const count = (n) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
export const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const percent = (n, digits = 0) => `${(n * 100).toFixed(digits)}%`;
export const signed = (n, digits = 0) =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n * 100).toFixed(digits)}%`;
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const within = (value, min, max, name) => {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new Error(`${name} must be between ${min} and ${max}.`);
  return value;
};

// ---- Diagnosis -------------------------------------------------------------
export function mixByPeriod(rows = history) {
  const first = sum(
    rows.filter((row) => row.period === 1),
    "buyers",
  );
  return Array.from({ length: PERIODS }, (_, index) => {
    const slice = rows.filter((row) => row.period === index + 1);
    const paidRows = slice.filter((row) => !row.owned);
    const paid = sum(paidRows, "buyers");
    const total = sum(slice, "buyers");
    const owned = total - paid;
    return {
      period: index + 1,
      total,
      paid,
      owned,
      paidShare: paid / total,
      ownedShare: owned / total,
      index: (total / first) * 100,
      paidIndex: (paid / first) * 100,
      ownedIndex: (owned / first) * 100,
      paidCost: sum(paidRows, "spend") / paid,
    };
  });
}

export function diagnosis() {
  const periods = mixByPeriod();
  const first = periods[0];
  const last = periods.at(-1);
  const change = (key) => last[key] / first[key] - 1;
  return {
    provenance: "synthetic",
    totalGrowth: change("total"),
    paidGrowth: change("paid"),
    ownedGrowth: change("owned"),
    paidCostGrowth: change("paidCost"),
    paidShareStart: first.paidShare,
    paidShareNow: last.paidShare,
    ownedShareNow: last.ownedShare,
    paidCostStart: first.paidCost,
    paidCostNow: last.paidCost,
    buyersNow: last.total,
    periods,
  };
}

// ---- Prioritization ---------------------------------------------------------
// Impact comes from a published rule, so nobody can tune a favourite by hand.
export const impactBands = [
  { min: 14, score: 3, label: "Very high" },
  { min: 11, score: 2, label: "High" },
  { min: 8, score: 1, label: "Medium" },
  { min: 5, score: 0.5, label: "Low" },
  { min: 0, score: 0.25, label: "Minimal" },
];

export function rice({ reach, impact, confidence, effort }) {
  return effort > 0 ? (reach * impact * confidence) / effort : 0;
}

export function channelTable() {
  const latest = history.filter((row) => row.period === PERIODS);
  const ownedTotal = sum(
    latest.filter((row) => row.owned),
    "buyers",
  );
  return channels.map((channel) => {
    const row = latest.find((item) => item.channel === channel.id);
    const costPerBuyer = row.spend / row.buyers;
    const ratio = channel.value / costPerBuyer;
    const band = impactBands.find((item) => ratio >= item.min);
    const reach = channel.owned
      ? Math.round(row.buyers * channel.uplift)
      : null;
    return {
      ...channel,
      buyers: row.buyers,
      costPerBuyer,
      ratio,
      impact: band.score,
      impactLabel: band.label,
      reach,
      ownedShare: channel.owned ? row.buyers / ownedTotal : null,
      rice: channel.owned
        ? rice({
            reach,
            impact: band.score,
            confidence: channel.confidence,
            effort: channel.effort,
          })
        : null,
    };
  });
}

export const rankedChannels = () =>
  channelTable()
    .filter((row) => row.owned)
    .sort((a, b) => b.rice - a.rice);

// ---- Objective 1: more owned acquisition ------------------------------------
const base = mixByPeriod().at(-1);
export function mixScenario({
  mode = "pilot",
  ownedLift = 0,
  paidChange = 0,
} = {}) {
  within(ownedLift, 0, 100, "Owned lift");
  within(paidChange, -100, 100, "Paid change");
  const paidDelta =
    mode === "pilot" ? 0 : mode === "scale" ? -ownedLift : paidChange;
  const paid = Math.max(0, base.paidIndex + paidDelta);
  const owned = base.ownedIndex + ownedLift;
  const total = paid + owned;
  return {
    paid,
    owned,
    total,
    baseline: base.index,
    ownedShare: total > 0 ? owned / total : null,
    targetMet: total > 0 && owned / total >= OWNED_TARGET,
    volumeHeld: total >= base.index - 1e-9,
  };
}
export function requiredLift(mode) {
  const { paidIndex: paid, ownedIndex: owned, index: total } = base;
  return mode === "scale"
    ? total * OWNED_TARGET - owned
    : (paid * OWNED_TARGET) / (1 - OWNED_TARGET) - owned;
}

// ---- Objective 2: no new dependency -----------------------------------------
export function diversification(lifts = {}) {
  const rows = channelTable()
    .filter((row) => row.owned)
    .map((row) => ({
      id: row.id,
      name: row.name,
      buyers:
        row.buyers *
        (1 + within(lifts[row.id] ?? 0, 0, 300, "Channel lift") / 100),
    }));
  const total = sum(rows, "buyers");
  const shares = rows.map((row) => ({ ...row, share: row.buyers / total }));
  const largest = shares.reduce((a, b) => (b.share > a.share ? b : a));
  return {
    rows: shares,
    total,
    largest,
    limitMet: largest.share <= CONCENTRATION_LIMIT,
  };
}

// ---- Referral funnel and pilot economics -------------------------------------
export const funnelDefaults = {
  eligible: 9000,
  exposure: 80,
  participation: 27,
  invites: 1.6,
  conversion: 9,
};
export function referralFunnel(input = {}) {
  const f = { ...funnelDefaults, ...input };
  within(f.eligible, 0, 1_000_000, "Eligible members");
  for (const key of ["exposure", "participation", "conversion"])
    within(f[key], 0, 100, key);
  within(f.invites, 0, 20, "Invites");
  const exposed = (f.eligible * f.exposure) / 100;
  const sharers = (exposed * f.participation) / 100;
  const invited = sharers * f.invites;
  const attributed = (invited * f.conversion) / 100;
  return { eligible: f.eligible, exposed, sharers, invited, attributed };
}

export const pilotDefaults = {
  incrementality: 45,
  contribution: 96,
  reward: 14,
  fixedMonthly: 1400,
  build: 38000,
  months: 12,
};
export function pilotEconomics(input = {}, funnel = referralFunnel()) {
  const p = { ...pilotDefaults, ...input };
  within(p.incrementality, 0, 100, "Incrementality");
  for (const key of ["contribution", "reward", "fixedMonthly", "build"])
    within(p[key], 0, 10_000_000, key);
  const attributed = funnel.attributed * p.months;
  const incremental = (attributed * p.incrementality) / 100;
  const gain = incremental * p.contribution;
  // Rewards are paid on every attributed purchase, not only on the incremental ones.
  const variable = attributed * p.reward;
  const cost = variable + p.fixedMonthly * p.months + p.build;
  const possible = attributed * p.contribution;
  return {
    attributed,
    incremental,
    gain,
    variable,
    fixed: p.fixedMonthly * p.months,
    build: p.build,
    cost,
    net: gain - cost,
    roi: cost > 0 ? (gain - cost) / cost : null,
    costPerIncremental: incremental > 0 ? cost / incremental : null,
    breakEven: possible > 0 ? cost / possible : null,
    hurdleShare: possible > 0 ? (cost * (1 + HURDLE)) / possible : null,
    hurdle: HURDLE,
  };
}
export const signals = [
  { id: "weak", label: "Weak signal", incrementality: 25, decision: "Stop" },
  {
    id: "partial",
    label: "Partial signal",
    incrementality: 35,
    decision: "Iterate",
  },
  {
    id: "strong",
    label: "Strong signal",
    incrementality: 45,
    decision: "Expand in steps",
  },
].map((signal) => ({
  ...signal,
  ...pilotEconomics({ incrementality: signal.incrementality }),
}));

// Two-sided test of two proportions, 5% significance and 80% power.
export function sampleSizePerArm(baseRate, uplift) {
  const p1 = within(baseRate, 0.0001, 0.9, "Base rate");
  const p2 = p1 * (1 + within(uplift, 0.01, 5, "Uplift"));
  const pooled = (p1 + p2) / 2;
  const root =
    1.959964 * Math.sqrt(2 * pooled * (1 - pooled)) +
    0.841621 * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return Math.ceil(root ** 2 / (p2 - p1) ** 2);
}
