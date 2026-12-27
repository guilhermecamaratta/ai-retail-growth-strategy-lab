import { createToolkit, percentArg, schema } from "./toolkit.js";
import {
  CONCENTRATION_LIMIT,
  HURDLE,
  OWNED_TARGET,
  diagnosis,
  diversification,
  pilotEconomics,
  rankedChannels,
  referralFunnel,
} from "./model.js";

const round = (n, digits = 3) =>
  n === null ? null : Number(n.toFixed(digits));

export const toolkit = createToolkit([
  {
    name: "get_growth_diagnosis",
    description:
      "Read the synthetic acquisition history: growth, paid and owned shares, and paid cost per buyer.",
    parameters: schema(),
    run() {
      const d = diagnosis();
      return {
        provenance: "synthetic",
        totalGrowth: round(d.totalGrowth),
        paidGrowth: round(d.paidGrowth),
        ownedGrowth: round(d.ownedGrowth),
        paidShareStart: round(d.paidShareStart),
        paidShareNow: round(d.paidShareNow),
        paidCostStart: round(d.paidCostStart, 1),
        paidCostNow: round(d.paidCostNow, 1),
        ownedTarget: OWNED_TARGET,
      };
    },
  },
  {
    name: "rank_channels",
    description:
      "Rank the six owned channels with RICE and show the inputs behind each score.",
    parameters: schema(),
    run() {
      return {
        provenance:
          "synthetic history with assumed uplift, confidence and effort",
        concentrationLimit: CONCENTRATION_LIMIT,
        largestOwnedShare: round(diversification().largest.share),
        channels: rankedChannels().map((row) => ({
          name: row.name,
          reach: row.reach,
          impact: row.impact,
          confidence: row.confidence,
          effort: row.effort,
          rice: round(row.rice, 0),
          contributionToCost: round(row.ratio, 1),
        })),
      };
    },
  },
  {
    name: "simulate_referral_pilot",
    description:
      "Calculate twelve-month referral economics for an assumed participation and an assumed share of purchases that are truly new.",
    parameters: schema(
      {
        participation: percentArg(
          "Share of exposed members who send an invitation",
        ),
        incrementality: percentArg(
          "Share of attributed purchases that are truly new",
        ),
      },
      ["participation", "incrementality"],
    ),
    run({ participation, incrementality }) {
      const result = pilotEconomics(
        { incrementality },
        referralFunnel({ participation }),
      );
      return {
        status: "illustrative scenario, not a forecast",
        attributedBuyers: round(result.attributed, 0),
        incrementalBuyers: round(result.incremental, 0),
        contribution: round(result.gain, 0),
        fullCost: round(result.cost, 0),
        net: round(result.net, 0),
        roi: round(result.roi),
        breakEvenIncrementality: round(result.breakEven),
        hurdle: HURDLE,
        clearsHurdle: result.roi !== null && result.roi >= HURDLE,
      };
    },
  },
  {
    name: "get_decision_rules",
    description:
      "Read the stop, iterate and expand rules of the referral pilot.",
    parameters: schema(),
    run: () => ({
      stop: [
        "Rewards are being abused or claimed twice",
        "Contribution per new buyer is negative after full cost",
        "Paid volume falls while the pilot runs",
      ],
      iterate: "Positive lift, but the return is below the 25% hurdle",
      expand:
        "Lift confirmed against the holdout and return at or above the hurdle",
      owner: "A named person approves every change of stage",
    }),
  },
]);
