import { createGuide, readPercents } from "./guided-core.js";
import {
  count,
  money,
  percent,
  pilotDefaults,
  funnelDefaults,
  signed,
} from "./model.js";
import { toolkit } from "./tools.js";

const intents = [
  {
    topic: "Referral pilot scenario",
    match: [
      /incremental/i,
      /referral|pilot|invit|member/i,
      /participat|scenario|simulat|calculate|roi|return|break.?even|econom|cost|profit/i,
      /truly new|holdout|causal/i,
    ],
    plan(question) {
      const given = readPercents(question, {
        participation: ["participat", "sharing", "invit"],
        incrementality: ["increment", "truly new", "causal", "lift"],
      });
      return [
        {
          name: "simulate_referral_pilot",
          args: {
            participation: funnelDefaults.participation,
            incrementality: pilotDefaults.incrementality,
            ...given,
          },
        },
      ];
    },
    explain: (r, args) =>
      `With ${args.participation}% participation and ${args.incrementality}% of purchases truly new, the model gives ${count(r.attributedBuyers)} attributed buyers in twelve months, of which ${count(r.incrementalBuyers)} are incremental. Contribution of ${money(r.contribution)} against a full cost of ${money(r.fullCost)} returns ${signed(r.roi)}. ${r.clearsHurdle ? `That clears the ${percent(r.hurdle)} hurdle.` : `That is below the ${percent(r.hurdle)} hurdle, so the rule is not to expand.`} ${r.breakEvenIncrementality === null ? "" : `Break-even needs ${percent(r.breakEvenIncrementality)} truly new purchases.`} These are assumptions, not a forecast.`,
  },
  {
    topic: "Channel ranking",
    match: [
      /channel/i,
      /rank|priorit|rice|first|closer look|opportunit|which/i,
      /search|app store|creator|store to digital|direct/i,
    ],
    plan: () => [{ name: "rank_channels" }],
    explain: (r) => {
      const [first, second] = r.channels;
      return `${first.name} ranks first with a RICE score of ${count(first.rice)}, ahead of ${second.name} at ${count(second.rice)}. Its reach is ${count(first.reach)} incremental buyers in 90 days, and each dollar of cost returns ${first.contributionToCost} dollars of assumed contribution. ${first.confidence < 0.8 ? `Confidence is only ${percent(first.confidence)}, which is why the next step is a controlled pilot and not a launch.` : ""} The ranking orders tests. It does not prove any effect.`;
    },
  },
  {
    topic: "Pilot decision rules",
    match: [/guardrail|stop|rule|risk|abuse|fraud/i, /pilot|expand|scale/i],
    plan: () => [{ name: "get_decision_rules" }],
    explain: (r) =>
      `The pilot stops if any of these happens: ${r.stop.map((item) => item.charAt(0).toLowerCase() + item.slice(1)).join("; ")}. It iterates when there is positive lift but the return is below the hurdle. It expands only when the lift is confirmed against the holdout and the return clears the hurdle. ${r.owner}.`,
  },
  {
    topic: "Acquisition diagnosis",
    match: [
      /paid|media|depend/i,
      /mix|share|growth|grew|growing|diagnos|baseline|trend|history|data/i,
      /cost|expensive|cac/i,
      /what happened|summary|overview/i,
    ],
    plan: () => [{ name: "get_growth_diagnosis" }],
    explain: (r) =>
      `Total acquisition grew ${percent(r.totalGrowth)} over five periods, and all of the net growth came from paid media (${signed(r.paidGrowth)}). Owned channels moved ${signed(r.ownedGrowth)}. The paid share went from ${percent(r.paidShareStart)} to ${percent(r.paidShareNow)} and each paid buyer now costs ${money(r.paidCostNow)} instead of ${money(r.paidCostStart)}. The data shows the change in mix. It does not show why it happened.`,
  },
];

export const suggestions = [
  "What happened to the acquisition mix?",
  "Which channel should be tested first?",
  "What if participation is 20% and incrementality is 35%?",
  "What would stop the referral pilot?",
];

export const guide = createGuide({
  intents,
  toolkit,
  boundary:
    "The analyst is read-only: it cannot send, pay, change or approve anything.",
  topics: [
    "the acquisition mix",
    "the channel ranking",
    "referral pilot scenarios",
    "the pilot decision rules",
  ],
});
