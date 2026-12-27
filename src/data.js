import config from "./config.json" with { type: "json" };
// Educational fixtures generated from a fixed seed. No imported company data.
export function randomSequence(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function createDataset(kind = config.kind) {
  const random = randomSequence(73021);
  if (kind === "growth")
    return [
      ["Search", 24800, 432, 7200, 210, 0.66, 3],
      ["Paid acquisition", 38600, 614, 21400, 480, 0.82, 4],
      ["Member referrals", 9200, 302, 3800, 250, 0.56, 2],
      ["Community", 6700, 184, 2900, 140, 0.48, 3],
      ["Store activation", 11400, 278, 5100, 190, 0.61, 4],
      ["Editorial", 7800, 168, 2600, 120, 0.45, 2],
    ].map(([name, visits, buyers, spend, reach, confidence, effort], i) => ({
      id: `CH-${i + 1}`,
      name,
      visits,
      buyers,
      spend,
      reach: reach * 10,
      confidence,
      effort,
      impact: 1 + (i % 3) * 0.5,
    }));
  if (kind === "payments") {
    const rows = [];
    for (let month = 1; month <= 6; month++)
      for (let merchant = 1; merchant <= 5; merchant++)
        for (const channel of ["Online", "In person"]) {
          const attempts = 650 + Math.floor(random() * 740);
          const rate =
            0.78 +
            random() * 0.12 -
            (merchant === 3 && month >= 4 && channel === "Online" ? 0.17 : 0);
          const approved = Math.floor(attempts * rate);
          const denied = attempts - approved;
          const cardStatus = Math.floor(
            denied * (merchant === 3 ? 0.59 : 0.32),
          );
          const limit = Math.floor((denied - cardStatus) * 0.57);
          rows.push({
            id: `CELL-${month}-${merchant}-${channel === "Online" ? "O" : "P"}`,
            month,
            merchant: `Merchant ${String(merchant).padStart(2, "0")}`,
            channel,
            attempts,
            approved,
            cardStatus,
            limit,
            risk: denied - cardStatus - limit,
            averageAmount: 35 + Math.floor(random() * 130),
          });
        }
    return rows;
  }
  return Array.from({ length: 12 }, (_, i) => ({
    id: `PT-${String(i + 1).padStart(3, "0")}`,
    name: `Partner ${String(i + 1).padStart(2, "0")}`,
    segment: ["Independent", "Network", "Regional"][i % 3],
    matureCases: i === 2 ? 5 : 18 + i * 2,
    unresolved: 1 + (i % 6),
    repeats: i % 5,
    verified: i === 2 ? 3 : 12 + i,
    stale: i === 5,
    financialRisk: i === 3,
    authorized: i !== 8,
    tickets: 15 + Math.floor(random() * 55),
    satisfaction: 72 + Math.floor(random() * 24),
  }));
}
export const dataset = createDataset();
