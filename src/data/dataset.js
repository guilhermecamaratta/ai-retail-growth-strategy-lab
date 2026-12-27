// Synthetic acquisition history for a fictional retailer, generated from a fixed seed.
// Nothing here is imported, sampled or adapted from a real company.
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Five consecutive 90-day periods.
export const PERIODS = 5;

// base: buyers in period 1 · growth: change per period · cost: spend per buyer in period 1
// value: assumed 12-month contribution per buyer · uplift: assumed gain in 90 days
export const channels = [
  {
    id: "paid",
    name: "Paid media",
    short: "Paid media",
    owned: false,
    base: 5200,
    growth: 0.145,
    cost: 31,
    costGrowth: 0.09,
    value: 92,
  },
  {
    id: "search",
    name: "Organic search",
    short: "Search",
    owned: true,
    base: 1900,
    growth: -0.03,
    cost: 9,
    costGrowth: 0.02,
    value: 95,
    effort: 4,
    confidence: 0.6,
    uplift: 0.1,
  },
  {
    id: "app",
    name: "App stores",
    short: "App stores",
    owned: true,
    base: 620,
    growth: 0.03,
    cost: 9.4,
    costGrowth: 0.01,
    value: 112,
    effort: 2,
    confidence: 0.6,
    uplift: 0.14,
  },
  {
    id: "direct",
    name: "Direct and brand",
    short: "Direct",
    owned: true,
    base: 1500,
    growth: -0.05,
    cost: 8.2,
    costGrowth: 0.02,
    value: 118,
    effort: 3,
    confidence: 0.5,
    uplift: 0.08,
  },
  {
    id: "referral",
    name: "Member referral",
    short: "Referral",
    owned: true,
    base: 340,
    growth: 0.06,
    cost: 8,
    costGrowth: 0.02,
    value: 146,
    effort: 3,
    confidence: 0.7,
    uplift: 0.88,
  },
  {
    id: "creators",
    name: "Partners and creators",
    short: "Creators",
    owned: true,
    base: 480,
    growth: 0.02,
    cost: 15,
    costGrowth: 0.03,
    value: 90,
    effort: 2,
    confidence: 0.5,
    uplift: 0.16,
  },
  {
    id: "stores",
    name: "Store to digital",
    short: "Stores",
    owned: true,
    base: 760,
    growth: -0.02,
    cost: 17,
    costGrowth: 0.02,
    value: 134,
    effort: 7,
    confidence: 0.4,
    uplift: 0.3,
  },
];

export function createHistory() {
  const random = seeded(48121);
  return channels.flatMap((channel) =>
    Array.from({ length: PERIODS }, (_, index) => {
      const wobble = 0.985 + random() * 0.03;
      const buyers = Math.round(
        channel.base * (1 + channel.growth) ** index * wobble,
      );
      const costPerBuyer = channel.cost * (1 + channel.costGrowth) ** index;
      return {
        channel: channel.id,
        owned: channel.owned,
        period: index + 1,
        buyers,
        spend: Math.round(buyers * costPerBuyer),
      };
    }),
  );
}

export const history = createHistory();
