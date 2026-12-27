// The detail shown when someone points at, focuses or taps a part of a slide.
// Every number is calculated by the same model that draws the slide.
import {
  CONCENTRATION_LIMIT,
  HURDLE,
  OWNED_TARGET,
  RATIO_THRESHOLD,
  count,
  diagnosis,
  impactBands,
  mixByPeriod,
  money,
  percent,
  pilotDefaults,
  pilotEconomics,
  rankedChannels,
  referralFunnel,
  requiredLift,
  signals,
  signed,
} from "../lib/model.js";

const periods = mixByPeriod();
const now = diagnosis();
const last = periods.at(-1);
const funnel = referralFunnel();
const base = signals.at(-1);
const partial = signals[1];
const lift = Math.round(requiredLift("pilot"));

export const promiseHints = {
  Protect: {
    tone: "paid",
    kind: "Where paid media stands",
    title: "Hold today's paid volume",
    stats: [
      ["Paid buyers", count(last.paid)],
      ["Paid share", percent(last.paidShare)],
    ],
    rows: [
      ["Cost per paid buyer", money(last.paidCost)],
      ["Cost change in five periods", signed(now.paidCostGrowth)],
    ],
    note: "The pilot adds buyers on top. It does not move media budget.",
  },
  Prove: {
    tone: "owned",
    kind: "Pilot, base case",
    title: "Run one referral pilot",
    stats: [
      ["Truly new purchases", percent(base.incrementality / 100)],
      ["Return in 12 months", signed(base.roi)],
    ],
    rows: [
      ["Return needed to expand", percent(HURDLE)],
      ["Break-even share", percent(base.breakEven)],
    ],
    note: "A holdout group shows which purchases would have happened anyway.",
  },
  Build: {
    tone: "teal",
    kind: "Owned channels",
    title: "Connect stores to accounts",
    stats: [
      ["Owned share now", percent(last.ownedShare)],
      ["Target", percent(OWNED_TARGET)],
    ],
    rows: [
      ["Owned growth needed", `${lift} index points`],
      ["Limit for one owned channel", percent(CONCENTRATION_LIMIT)],
    ],
    note: "Store sign-up needs consent and a clear benefit for the member.",
  },
};

const groups = {
  scale: ["paid", "Scale and convenience"],
  attention: ["gray", "Attention and influence"],
  special: ["owned", "Specialized buying"],
  brand: ["teal", "Brand ecosystems"],
};
const model = (group, title, list, risk) => ({
  tone: groups[group][0],
  kind: groups[group][1],
  title,
  list,
  rows: [["What limits it", risk]],
  note: "An illustrative reading of a business type, not of a company.",
});
export const modelHints = {
  "General marketplaces": model(
    "scale",
    "How general marketplaces grow",
    [
      "A very wide range, so one search often solves the purchase",
      "Fast delivery as part of a paid membership",
      "Sellers pay for visibility, which funds lower prices",
    ],
    "Low loyalty to any one category",
  ),
  "Price-led marketplaces": model(
    "scale",
    "How price-led marketplaces grow",
    [
      "Daily offers and coupons that bring people back to look",
      "Games and credits inside the app",
      "Long delivery times in exchange for a lower price",
    ],
    "Little trust when the purchase is important",
  ),
  "Fast-delivery apps": model(
    "scale",
    "How fast-delivery apps grow",
    [
      "Delivery in minutes for a short list of products",
      "Frequent use for food opens the door to other purchases",
      "Free delivery for subscribers",
    ],
    "Small range and a high cost per order",
  ),
  "Sports media": model(
    "attention",
    "How sports media grow",
    [
      "News, results and live coverage of a sport",
      "Newsletters and alerts that build a habit",
      "Partner links that earn a share of the sale",
    ],
    "They send the buyer somewhere else",
  ),
  "Athletes and creators": model(
    "attention",
    "How athletes and creators grow",
    [
      "Personal trust with a specific audience",
      "Short videos that show the product in use",
      "Codes that connect a sale to the person who suggested it",
    ],
    "Results depend on a few people",
  ),
  "Sports outlets": model(
    "special",
    "How sports outlets grow",
    [
      "Last season's products at a clear discount",
      "Limited stock that asks for a quick decision",
      "Price alerts for a size or a style",
    ],
    "Thin margin and uneven stock",
  ),
  "Running specialists": model(
    "special",
    "How running specialists grow",
    [
      "Advice on the right shoe for each runner",
      "Tests and training guides that appear in search",
      "Good service after the purchase",
    ],
    "A smaller audience for each sport",
  ),
  "Sports brand stores": model(
    "brand",
    "How sports brand stores grow",
    [
      "Launches available there first",
      "The full collection and the brand's own story",
      "Customer data that improves the next product",
    ],
    "Only one brand to choose from",
  ),
  "Training clubs": model(
    "brand",
    "How training clubs grow",
    [
      "Group training, races and member prices",
      "Points and levels that reward a second purchase",
      "Members who invite people like them",
    ],
    "Benefits cost money before loyalty shows up",
  ),
  "The retailer in this study": {
    tone: "owned",
    kind: "Between specialists and brands",
    title: "What this sports retailer can use",
    stats: [
      ["Owned share today", percent(last.ownedShare)],
      ["Target in 12 months", percent(OWNED_TARGET)],
    ],
    list: [
      "Physical stores where people already try on shoes",
      "Member accounts with consent to be contacted",
      "Several sports brands in one place, with expert staff",
    ],
    note: "A fictional retailer. The position on the map is a judgment.",
  },
};

const stage = (tone, title, question, metric, warning, list) => ({
  tone,
  kind: "Stage of the growth system",
  title,
  text: question,
  rows: [
    ["Main measure", metric],
    ["Early warning", warning],
  ],
  list,
});
export const stageHints = {
  acquisition: stage(
    "paid",
    "Acquisition",
    "Do the right people arrive, at a cost we can sustain?",
    "New buyers and cost per buyer",
    "Cost rises faster than volume",
    [
      `${count(last.total)} buyers in the last period`,
      `${percent(last.paidShare)} of them came from paid media`,
    ],
  ),
  activation: stage(
    "teal",
    "Activation",
    "Do visitors reach a first purchase that is delivered and kept?",
    "Share of new visitors who buy",
    "More visits with the same number of orders",
    ["Fix the page before paying for more visits"],
  ),
  retention: stage(
    "gray",
    "Retention",
    "Is there a reason to come back without another ad?",
    "Second purchase within 90 days",
    "Returns grow in recent groups of buyers",
    ["A happy member is the source of the next stage"],
  ),
  referral: stage(
    "owned",
    "Referral",
    "Do members bring people who would not have come alone?",
    "Truly new buyers for each member invited",
    "Many invitations, few new accounts",
    [
      `${count(funnel.sharers)} members share in a typical month`,
      `${count(funnel.attributed)} purchases come from those invitations`,
    ],
  ),
  revenue: stage(
    "gold",
    "Revenue",
    "Does each buyer leave money after every cost?",
    "Contribution in 12 months",
    "Discounts grow faster than margin",
    [`${money(pilotDefaults.contribution)} assumed for each new purchase`],
  ),
};
export const loopHint = {
  tone: "owned",
  kind: "Why referral is different",
  title: "The referral loop",
  text: "Media stops when the budget stops. A loop gives part of the result back to the start.",
  rows: [
    ["Members who see the offer", count(funnel.exposed)],
    ["Members who share", count(funnel.sharers)],
    ["People invited", count(funnel.invited)],
    ["Purchases", count(funnel.attributed)],
  ],
  note: "One month of the pilot, base assumptions.",
};

const step = (value) => `${value >= 0 ? "+" : "−"}${count(Math.abs(value))}`;
export const periodHints = periods.map((p, index) => {
  const before = periods[index - 1];
  return {
    tone: "paid",
    kind: index ? `Compared with period ${index}` : "Starting point",
    title: `Period ${p.period}`,
    stats: [
      ["Buyers", count(p.total)],
      ["Cost per paid buyer", money(p.paidCost)],
    ],
    bars: {
      title: "Where the buyers came from",
      items: [
        {
          name: "Paid",
          tone: "paid",
          share: p.paidShare,
          value: percent(p.paidShare),
        },
        {
          name: "Owned",
          tone: "owned",
          share: p.ownedShare,
          value: percent(p.ownedShare),
        },
      ],
    },
    rows: before
      ? [
          ["Paid buyers", `${count(p.paid)} (${step(p.paid - before.paid)})`],
          [
            "Owned buyers",
            `${count(p.owned)} (${step(p.owned - before.owned)})`,
          ],
          ["Change in cost", signed(p.paidCost / before.paidCost - 1)],
        ]
      : [
          ["Paid buyers", count(p.paid)],
          ["Owned buyers", count(p.owned)],
        ],
  };
});

export const channelHint = (row) => ({
  tone: row.id === "referral" ? "owned" : "paid",
  kind: "How the score is built",
  title: row.name,
  stats: [
    ["RICE score", count(row.rice)],
    ["Contribution per dollar", `${row.ratio.toFixed(1)} to 1`],
  ],
  rows: [
    [
      "Reach",
      `${count(row.buyers)} buyers × ${percent(row.uplift)} uplift = ${count(row.reach)}`,
    ],
    [
      "Impact",
      `${money(row.value)} ÷ ${money(row.costPerBuyer)} per buyer = ${row.impact}`,
    ],
    ["Confidence", percent(row.confidence)],
    ["Effort", `${row.effort} sprints`],
    ["Share of owned buyers", percent(row.ownedShare)],
  ],
  formula: `${count(row.reach)} × ${row.impact} × ${percent(row.confidence)} ÷ ${row.effort} = ${count(row.rice)}`,
  note: "Uplift, confidence and effort are judgments. The rest is calculated.",
});
export const termHints = {
  Reach: {
    tone: "owned",
    kind: "Definition",
    title: "Reach",
    text: "Extra buyers expected in 90 days, not everyone who might see the change.",
    formula: "Buyers in the last period × assumed uplift",
  },
  Impact: {
    tone: "owned",
    kind: "Definition",
    title: "Impact",
    text: "A fixed table turns contribution per dollar into a score, so nobody can set it by hand.",
    formula: "Contribution in 12 months ÷ cost per buyer",
  },
  Confidence: {
    tone: "owned",
    kind: "Definition",
    title: "Confidence",
    text: "How strong the evidence is today. It lowers the score of ideas we know little about.",
    list: ["70% with similar results before", "40% when it is mostly a guess"],
  },
  Effort: {
    tone: "owned",
    kind: "Definition",
    title: "Effort",
    text: "Sprints of two weeks for the whole team, until a version that can be measured.",
  },
};
export const bandHints = impactBands.map((band, index) => {
  const above = impactBands[index - 1]?.min ?? Infinity;
  const inside = rankedChannels().filter(
    (row) => row.ratio >= band.min && row.ratio < above,
  );
  return {
    tone: "gray",
    kind: `Impact score ${band.score}`,
    title: `${band.label} impact`,
    text: inside.length
      ? "Channels in this band today:"
      : "No channel is in this band today.",
    rows: inside.map((row) => [row.name, `${row.ratio.toFixed(1)} to 1`]),
  };
});

export const returnHint = (row, rank) => ({
  tone: row.ratio >= RATIO_THRESHOLD ? "owned" : "paid",
  kind:
    row.ratio >= RATIO_THRESHOLD
      ? "Above the 10 to 1 threshold"
      : "Below the 10 to 1 threshold",
  title: row.name,
  stats: [
    ["Return", `${row.ratio.toFixed(1)} to 1`],
    ["Effort", `${row.effort} sprints`],
  ],
  rows: [
    ["Contribution per buyer", money(row.value)],
    ["Cost per buyer", money(row.costPerBuyer)],
    ["Return per sprint", (row.ratio / row.effort).toFixed(1)],
    ["Place in the RICE ranking", `${rank} of 6`],
  ],
});

export const proofHints = {
  Lift: {
    tone: "owned",
    kind: "How it is measured",
    title: "Compare two similar groups",
    text: "Members are divided at random before the first invitation. Only one group sees the offer.",
    rows: [
      ["Needed to break even", `${percent(base.breakEven)} truly new`],
      ["Needed to expand", `${percent(base.hurdleShare)} truly new`],
    ],
    note: "Counting everyone who used a link would credit purchases that were coming anyway.",
  },
  "Unit economics": {
    tone: "paid",
    kind: "How it is measured",
    title: "Full cost, base case",
    rows: [
      ["Rewards on every purchase", money(base.variable)],
      ["Operation, 12 months", money(base.fixed)],
      ["Team build", money(base.build)],
      ["Cost per truly new buyer", money(base.costPerIncremental)],
    ],
    note: `A paid buyer costs ${money(last.paidCost)} in media alone.`,
  },
  "Buyer quality": {
    tone: "teal",
    kind: "How it is measured",
    title: "Follow each group for 90 days",
    list: [
      "Second purchase after 30 and 90 days",
      "Returns and refunds of the first order",
      "Compared with buyers from other channels in the same weeks",
    ],
    note: "An average of all buyers would hide a weak recent group.",
  },
  Operation: {
    tone: "gold",
    kind: "How it is measured",
    title: "Checks before the reward",
    list: [
      "The friend has no earlier purchase",
      "Payment, address and device are not repeated",
      "The order is delivered and the return window is closed",
    ],
    note: "A person reviews exceptions. Nobody loses a reward without a reason.",
  },
};

export const economicsHints = {
  Contribution: {
    tone: "owned",
    kind: "How it is calculated",
    title: `Contribution of ${money(base.gain)}`,
    rows: [
      ["Attributed purchases", count(base.attributed)],
      ["Truly new", `${base.incrementality}% = ${count(base.incremental)}`],
      ["Contribution each", money(pilotDefaults.contribution)],
    ],
    formula: `${count(base.incremental)} × ${money(pilotDefaults.contribution)}`,
    note: "Contribution is what is left after product, delivery, returns and taxes. It is not revenue.",
  },
  "Full cost": {
    tone: "paid",
    kind: "How it is calculated",
    title: `Full cost of ${money(base.cost)}`,
    bars: {
      items: [
        ["Rewards", base.variable, "owned"],
        ["Team build", base.build, "paid"],
        ["Operation", base.fixed, "gray"],
      ].map(([name, value, tone]) => ({
        name,
        tone,
        share: value / base.cost,
        value: money(value),
      })),
    },
    note: "Rewards are paid on every attributed purchase, new or not.",
  },
  Net: {
    tone: "teal",
    kind: "How it is calculated",
    title: `Net result of ${money(base.net)}`,
    formula: `${money(base.gain)} − ${money(base.cost)}`,
    rows: [["Return on cost", signed(base.roi)]],
    note: "One year only. Later purchases of the same buyers are not counted.",
  },
};
export const roiHint = (share, inputs = {}, monthly) => {
  const r = pilotEconomics({ ...inputs, incrementality: share }, monthly);
  if (r.roi === null) return null;
  return {
    tone: r.roi >= HURDLE ? "teal" : r.roi >= 0 ? "gold" : "red",
    kind: r.roi >= HURDLE ? "Expand" : r.roi >= 0 ? "Iterate" : "Stop",
    title: `${share}% truly new`,
    stats: [
      ["Return", signed(r.roi)],
      ["Net", money(r.net)],
    ],
    rows: [
      ["New buyers", count(r.incremental)],
      [
        "Cost per new buyer",
        r.costPerIncremental ? money(r.costPerIncremental) : "No new buyers",
      ],
    ],
  };
};
export const signalHint = (row) => ({
  ...roiHint(row.incrementality),
  title: `${row.label}: ${row.decision.toLowerCase()}`,
  rows: [
    ["Attributed purchases", count(row.attributed)],
    ["Truly new", count(row.incremental)],
    ["Contribution", money(row.gain)],
    ["Full cost", money(row.cost)],
    ["Cost per new buyer", money(row.costPerIncremental)],
  ],
});
export const costHint = {
  tone: "gray",
  kind: "Definition",
  title: "Why the full cost",
  text: "Media savings are easy to show and easy to exaggerate. The study charges the program with everything it uses.",
  rows: [
    ["Reward for each purchase", money(pilotDefaults.reward)],
    ["Operation each month", money(pilotDefaults.fixedMonthly)],
    ["Team build", money(pilotDefaults.build)],
  ],
};

// The dashboard explains the card under the pointer in a strip below the cards.
export const boardDetails = {
  "Incremental buyers": [
    "New buyers in the invited group − new buyers in the holdout, in the same weeks",
    "It is the only number that shows what the program added.",
  ],
  "Return after full cost": [
    "(contribution − rewards − operation − team build) ÷ full cost",
    "A program can bring buyers and still lose money.",
  ],
  "Owned share": [
    "Buyers from owned channels ÷ all buyers",
    "It shows less dependence on media, with total volume held steady.",
  ],
  "Largest owned channel": [
    "Buyers from the largest owned channel ÷ all owned buyers",
    "It avoids changing one dependency for another.",
  ],
  "Repeat purchase": [
    "Buyers with a second order in 90 days ÷ buyers in the group",
    "It confirms that the new buyers have value after the first order.",
  ],
};

export const journeyHints = {
  delivered: {
    tone: "owned",
    kind: "What happens behind the screen",
    title: "The right moment",
    text: "The invitation appears only after a delivered order with no open complaint.",
    rows: [["Members who see it", `${funnelText("exposed")} a month`]],
  },
  invite: {
    tone: "owned",
    kind: "What happens behind the screen",
    title: "A personal link",
    text: "Each link belongs to one member and expires. Contacts are never read.",
    rows: [
      ["Members who share", `${funnelText("sharers")} a month`],
      ["People invited", `${funnelText("invited")} a month`],
    ],
  },
  welcome: {
    tone: "teal",
    kind: "What happens behind the screen",
    title: "Is this friend new?",
    text: "The benefit needs an account with no earlier purchase and a first order over $60.",
    rows: [["Purchases", `${funnelText("attributed")} a month`]],
  },
  pending: {
    tone: "gold",
    kind: "What happens behind the screen",
    title: "The reward waits",
    list: [
      "The order is delivered",
      "The return window closes",
      "The duplicate check passes",
    ],
    note: "The member can see the reason for the wait at any time.",
  },
  loop: {
    tone: "paid",
    kind: "What happens behind the screen",
    title: "A new member can invite",
    text: "The loop continues with the same rules, after that member's own first order.",
    note: "The holdout group never sees this screen.",
  },
};
function funnelText(key) {
  return count(funnel[key]);
}

export const learnHints = {
  Adoption: {
    tone: "owned",
    kind: "Assumption to test",
    title: "Adoption",
    rows: [
      ["Members who see the offer", count(funnel.exposed)],
      ["Members who share", count(funnel.sharers)],
    ],
    note: "If few members share, the moment or the reward is wrong.",
  },
  Acquisition: {
    tone: "teal",
    kind: "Assumption to test",
    title: "Acquisition",
    rows: [
      ["Purchases a month", count(funnel.attributed)],
      ["Truly new, base case", count(base.incremental / 12)],
    ],
    note: "The difference is people who would have bought without an invitation.",
  },
  Economics: {
    tone: "paid",
    kind: "Assumption to test",
    title: "Economics",
    rows: [
      ["Break-even share", percent(base.breakEven)],
      ["Share needed to expand", percent(base.hurdleShare)],
    ],
    note: "Both limits are written down before the first invitation.",
  },
};

export const phaseHints = {
  Prove: {
    tone: "owned",
    kind: "Inside this stage",
    title: "Controlled pilot",
    rows: [
      ["Owner", "Growth product"],
      ["Needs", "Orders, accounts and one event model"],
      ["Main risk", "A holdout group that is not kept apart"],
    ],
    note: "If the exit rule is not met, the next stages do not start.",
  },
  "Turn into a product": {
    tone: "paid",
    kind: "Inside this stage",
    title: "Stable referral program",
    rows: [
      ["Owner", "Growth product and support"],
      ["Needs", "A second audience with the same result"],
      ["Main risk", "Manual work hidden in support"],
    ],
  },
  "Start a second engine": {
    tone: "paid",
    kind: "Inside this stage",
    title: "Avoid a new dependency",
    rows: [
      ["Owner", "Growth product and marketing"],
      ["Needs", "App stores and direct channels, next in the ranking"],
      ["Main risk", "Two tests that share the same audience"],
    ],
  },
  "Balance the portfolio": {
    tone: "teal",
    kind: "Inside this stage",
    title: "Stores and search",
    rows: [
      ["Owner", "Growth product and store operations"],
      ["Needs", "Consent, staff training and content"],
      ["Owned growth still needed", `${lift} index points in total`],
    ],
    note: "These channels need more effort, so they come last.",
  },
};
export const foundationHints = {
  "Measure from day one": {
    tone: "gray",
    kind: "Foundation",
    title: "One event model",
    list: [
      "Group of each member, fixed before the test",
      "Origin of each order, only one per order",
      "Cost of each reward, on the day it is released",
    ],
  },
  "Decide with shared formulas": {
    tone: "gray",
    kind: "Foundation",
    title: "One place for each formula",
    text: "The slides, the lab, the analyst and the tests call the same functions, so a number cannot differ between them.",
  },
  "Add models after evidence": {
    tone: "gray",
    kind: "Foundation",
    title: "Rules first, models later",
    list: [
      "Best moment to invite, when there are enough shares to learn from",
      "Signs of abuse, when reviewers have marked real examples",
    ],
    note: "A model stays only if it does better than the simple rule.",
  },
};

export const toolHints = {
  get_growth_diagnosis: {
    tone: "paid",
    kind: "Read-only tool",
    title: "Growth diagnosis",
    rows: [
      ["Input", "None"],
      ["Returns", "Growth, shares and cost by period"],
    ],
    note: "Try: What happened to the acquisition mix?",
  },
  rank_channels: {
    tone: "paid",
    kind: "Read-only tool",
    title: "Channel ranking",
    rows: [
      ["Input", "None"],
      ["Returns", "Six channels with every part of the score"],
    ],
    note: "Try: Which channel should be tested first?",
  },
  simulate_referral_pilot: {
    tone: "owned",
    kind: "Calculation tool",
    title: "Pilot simulation",
    rows: [
      ["Input", "Participation and truly new share, 0 to 100"],
      ["Returns", "Buyers, cost, net result and return"],
    ],
    note: "Try: What if participation is 20% and incrementality is 35%?",
  },
  get_decision_rules: {
    tone: "paid",
    kind: "Read-only tool",
    title: "Decision rules",
    rows: [
      ["Input", "None"],
      ["Returns", "When to stop, iterate or expand"],
    ],
    note: "Try: What would stop the referral pilot?",
  },
};
export const modeHints = {
  question: {
    tone: "gray",
    kind: "First check",
    title: "The question is only data",
    text: "Text that looks like an instruction does not change the rules, the tools or the limits.",
  },
  guided: {
    tone: "owned",
    kind: "On this site",
    title: "How the guided analyst works",
    list: [
      "Keyword rules score the question",
      "Numbers in the question become inputs",
      "One calculation runs in the browser",
      "A template writes the answer",
    ],
    note: "When no rule matches, it says so and calculates nothing.",
  },
  live: {
    tone: "paid",
    kind: "Optional, on your computer",
    title: "How the live analyst works",
    list: [
      "The model asks for a tool",
      "The server checks the request and runs it",
      "The result returns to the model, up to four rounds",
    ],
    note: "The key stays on the server. The browser never receives it.",
  },
  answer: {
    tone: "teal",
    kind: "Last step",
    title: "What comes with each answer",
    list: [
      "The tools that ran",
      "The inputs that were used",
      "The raw result, to check the text against it",
    ],
  },
};
export const partialReturn = signed(partial.roi);
