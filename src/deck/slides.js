import {
  HURDLE,
  OWNED_TARGET,
  diagnosis,
  money,
  percent,
  rankedChannels,
  requiredLift,
  signals,
  signed,
} from "../lib/model.js";

const d = diagnosis();
const [first, second] = rankedChannels();
const base = signals.at(-1);

export const parts = [
  {
    id: "market",
    number: 1,
    title: "Market and the role of Product",
    short: "Market",
    question: "How do competitors win new buyers, and what can Product add?",
    answer:
      "Media buys attention. Product builds mechanisms that keep bringing buyers after the campaign ends.",
  },
  {
    id: "diagnosis",
    number: 2,
    title: "Diagnosis",
    short: "Diagnosis",
    question: "Is the retailer growing in a healthy way?",
    answer:
      "Volume grows, but every net new buyer came from paid media and each one costs more.",
  },
  {
    id: "priorities",
    number: 3,
    title: "Priorities and economics",
    short: "Priorities",
    question: "Which channel comes first, and when does it pay back?",
    answer:
      "Member referral comes first. It pays back only if enough purchases are truly new.",
  },
  {
    id: "pilot",
    number: 4,
    title: "Pilot, roadmap and analyst",
    short: "Pilot",
    question: "How is the idea tested without putting current sales at risk?",
    answer:
      "A mobile journey, a holdout group, clear stop rules and a read-only analyst.",
  },
];

export const sources = {
  data: {
    title: "Synthetic acquisition history",
    kind: "Generated data",
    text: "Seven channels over five 90-day periods, produced from a fixed seed in src/data/dataset.js.",
  },
  model: {
    title: "Decision model",
    kind: "Calculation",
    text: "Every figure on the slides is computed in src/lib/model.js, the same file the lab and the analyst use.",
  },
  assumption: {
    title: "Declared assumptions",
    kind: "Assumption",
    text: "Uplift, confidence, effort, contribution, reward and cost are planning inputs. You can change the main ones in the lab.",
  },
  judgement: {
    title: "Product judgement",
    kind: "Recommendation",
    text: "Sequence, stop rules and roadmap are proposals by the author. None of them was executed.",
  },
};

export const slides = [
  {
    slug: "direction",
    nav: "Direction",
    theme: "dark",
    minutes: 1,
    title:
      "Hold paid demand steady. Prove that members bring new buyers. Then grow the channels the retailer owns.",
    message:
      "This fictional sports retailer buys almost all of its growth with ads. One small referral pilot tests a cheaper way to win customers, without risking today's volume.",
    points: [
      "Protect current volume while the pilot runs.",
      "Prove the referral effect against a holdout group.",
      "Build on stores and member accounts after the evidence.",
    ],
    notes:
      "Open with the decision, not with the data. The order matters: protect, prove, then build.",
    sources: ["judgement"],
  },
  {
    slug: "market-models",
    nav: "Competitive models",
    part: "market",
    theme: "light",
    minutes: 2,
    status: "Context, illustrative",
    question: "Who competes for people who buy sports products online?",
    title: "Three models compete for the same sports shopper",
    message:
      "Scale, specialization and community attract buyers in different ways. This retailer sits between the last two.",
    points: [
      "Marketplaces win on range, price and convenience.",
      "Specialists win on category knowledge and service.",
      "Sports brand stores and creators win on belonging.",
      "Positions are an illustrative map of generic models. No real company is represented.",
    ],
    band: [
      "Reading",
      "Stores and member accounts are hard to copy with media budget alone. That is the asset to build on.",
    ],
    notes:
      "The map uses archetypes on purpose. The point is the type of advantage, not a list of companies.",
    sources: ["judgement"],
  },
  {
    slug: "growth-system",
    nav: "Growth system",
    part: "market",
    theme: "light",
    minutes: 1,
    status: "Hypothesis to test",
    question: "What does Product create that performance media alone does not?",
    title: "Media buys demand. Product builds loops that return",
    message:
      "A satisfied member can bring the next buyer. That closes the loop between retention, referral and acquisition.",
    points: [
      "Acquisition, activation, retention, referral and revenue work as one system.",
      "Referral is the step that feeds acquisition again.",
      "Select a stage on the slide to read its levers.",
    ],
    band: [
      "Answer",
      "Product turns the customer experience into an owned channel, so the same demand is not bought again every month.",
    ],
    notes: "Click a stage to open its levers. Spend the time on referral.",
    sources: ["judgement"],
  },
  {
    slug: "acquisition-mix",
    nav: "Acquisition mix",
    part: "diagnosis",
    theme: "dark",
    minutes: 3,
    status: "Synthetic observation",
    question: "Why does the retailer grow and still become more dependent?",
    title: `All net growth came from paid media, while its cost rose ${percent(d.paidCostGrowth)}`,
    message: `Paid acquisition grew ${percent(d.paidGrowth)}. Owned channels moved ${signed(d.ownedGrowth)} in the same five periods.`,
    points: [
      `Total acquisition: ${signed(d.totalGrowth)} over five periods.`,
      `Paid share: ${percent(d.paidShareStart)} to ${percent(d.paidShareNow)}.`,
      `Cost per paid buyer: ${money(d.paidCostStart)} to ${money(d.paidCostNow)}.`,
      "The data shows the change in mix. It does not show the cause.",
    ],
    band: [
      "Answer",
      `Growth is real, but the paid share reached ${percent(d.paidShareNow)} and each paid buyer costs ${money(d.paidCostNow)}. The mix needs a second engine.`,
    ],
    notes:
      "Two charts, two scales. Read volume first, then cost. Do not claim a cause: this is an observation.",
    sources: ["data", "model"],
  },
  {
    slug: "channel-ranking",
    nav: "RICE ranking",
    part: "priorities",
    theme: "light",
    minutes: 2,
    status: "Calculated",
    question: "Which owned channel deserves the first test?",
    title: `${first.name} ranks first under the same rules for everyone`,
    message:
      "Impact follows a published cost rule, so nobody can favour a channel by hand. Confidence discounts the unknown.",
    points: [
      `${first.name}: RICE ${Math.round(first.rice)}. ${second.name}: RICE ${Math.round(second.rice)}.`,
      "Reach counts incremental buyers in 90 days.",
      "Effort is measured in full team sprints of two weeks.",
      "The score orders tests. It does not replace judgement.",
    ],
    band: [
      "Reading",
      `${first.name} leads because it combines low cost per buyer with a large assumed uplift. That uplift is exactly what the pilot must prove.`,
    ],
    notes:
      "Explain one row in full, then compare. The gap is large, but it depends on an assumed uplift.",
    sources: ["data", "assumption", "model"],
  },
  {
    slug: "return-and-effort",
    nav: "Return and effort",
    part: "priorities",
    theme: "light",
    minutes: 1,
    status: "Calculated",
    question: "Does a second method reach the same answer?",
    title: "Return against effort points to the same first bet",
    message:
      "Only two measures here: assumed contribution per dollar of cost, and sprints until a measurable version.",
    points: [
      "The horizontal line marks a 10 to 1 return.",
      `${first.name} returns ${first.ratio.toFixed(1)} to 1 in ${first.effort} sprints.`,
      "Store to digital is strategic, but it takes seven sprints.",
    ],
    band: [
      "Reading",
      `Both methods select ${first.name.toLowerCase()}. App stores follow as a small, cheap second test.`,
    ],
    notes:
      "A second lens is a sanity check. If both methods disagreed, the debate would move to assumptions.",
    sources: ["data", "assumption", "model"],
  },
  {
    slug: "four-proofs",
    nav: "Four proofs",
    part: "priorities",
    theme: "dark",
    minutes: 2,
    status: "Hypothesis to test",
    question: "What is still missing before the idea can scale?",
    title: "Four proofs are missing before scale",
    message:
      "The current data is enough to choose a test. It is not enough to claim cause, profit or capacity.",
    points: [
      "Lift: buyers that would not have come anyway.",
      "Unit economics: contribution after every cost.",
      "Buyer quality: repeat purchase and returns.",
      "Operation: eligibility, duplicates and abuse.",
    ],
    band: [
      "Decision rule",
      "Starting with uncertainty is fine. Scaling needs all four proofs at the same time.",
    ],
    notes:
      "This slide protects the recommendation. It says out loud what is not known.",
    sources: ["judgement"],
  },
  {
    slug: "pilot-economics",
    nav: "Pilot economics",
    part: "priorities",
    theme: "dark",
    minutes: 2,
    status: "Simulated scenario",
    question: "How many purchases must be truly new for the pilot to pay back?",
    title: `The pilot breaks even when ${percent(base.breakEven)} of purchases are truly new`,
    message: `Every attributed purchase earns a reward, so attribution can look good and still lose money. Return needed: ${percent(HURDLE)}.`,
    points: signals
      .map(
        (s) =>
          `${s.label}: ${s.incrementality}% truly new, return ${signed(s.roi)}, decision: ${s.decision.toLowerCase()}.`,
      )
      .concat(
        `Reaching the ${percent(HURDLE)} return needs ${percent(base.hurdleShare)} truly new purchases.`,
      ),
    band: [
      "Investment rule",
      `Expand only if at least ${percent(base.hurdleShare)} of purchases are truly new. Below ${percent(base.breakEven)} the program loses money.`,
    ],
    notes:
      "Walk along the line from left to right. The two thresholds are the whole message.",
    sources: ["assumption", "model"],
  },
  {
    slug: "decision-dashboard",
    nav: "Decision dashboard",
    part: "priorities",
    theme: "dark",
    minutes: 2,
    status: "Simulated scenario",
    question: "Which few numbers should Product and Media review together?",
    title: "Five numbers and one shared rule for every review",
    message:
      "Switch the scenario to see how the same dashboard leads to stop, iterate or expand.",
    points: [
      "Incremental buyers against the holdout.",
      "Full cost per incremental buyer.",
      `Owned share, with a target of ${percent(OWNED_TARGET)}.`,
      "Largest owned channel, with a 30% limit.",
      "Repeat purchase of referred buyers.",
    ],
    notes:
      "Change the scenario live. The value is agreeing on the rule before seeing the numbers.",
    sources: ["assumption", "model"],
  },
  {
    slug: "member-journey",
    nav: "Member journey",
    part: "pilot",
    theme: "light",
    minutes: 2,
    status: "Interactive prototype",
    question: "What does the member see, and what must the pilot prove?",
    title: "A simple invitation, with the checks behind it",
    message:
      "The phone shows only what a member or a friend would see. The panel on the right shows what the team must learn.",
    points: [
      "Five steps, from a delivered order to a new inviter.",
      "The reward appears only after a valid purchase and the return window.",
      "Everything runs locally. Nothing is sent or paid.",
    ],
    notes:
      "Click through the five steps. Stop at the pending reward: that is where trust is built.",
    sources: ["judgement"],
  },
  {
    slug: "roadmap",
    nav: "Roadmap",
    part: "pilot",
    theme: "light",
    minutes: 2,
    status: "Proposal",
    question: "How does one pilot become a balanced portfolio?",
    title: "Prove in weeks, then diversify over the year",
    message:
      "Each stage opens only when the previous one meets its exit rule. Dates are planning estimates.",
    points: [
      "Weeks 1 to 8: prove the effect with a holdout.",
      "Months 3 and 4: turn the pilot into a product.",
      "Months 5 to 7: start a second owned engine.",
      "Months 8 to 12: balance the portfolio.",
    ],
    band: [
      "Reading",
      `The pilot alone does not reach the ${percent(OWNED_TARGET)} target. It takes about ${Math.round(requiredLift("pilot"))} index points of owned growth, so more than one engine is needed.`,
    ],
    notes: "Stress the exit rules. A date without an exit rule is only a wish.",
    sources: ["judgement", "model"],
  },
  {
    slug: "ai-analyst",
    nav: "AI analyst",
    part: "pilot",
    theme: "dark",
    minutes: 2,
    status: "Implemented",
    question: "Where does AI help, and where does it stop?",
    title: "The analyst reads and calculates. People decide",
    message:
      "Four tools, one shared calculation layer and two separate ways to run it. The public demo never calls a model.",
    points: [
      "The browser demo uses keyword rules and answer templates.",
      "The optional local backend lets a language model choose the tools.",
      "Both use the same four validated, read-only tools.",
      "Nothing can send, pay, publish or change data.",
    ],
    band: [
      "Boundary",
      "A model may explain a number. It never produces one, and it never executes a decision.",
    ],
    notes:
      "Be explicit: the public site is deterministic. The live mode exists in the repository and needs the operator's own key.",
    sources: ["model"],
  },
  {
    slug: "next-decision",
    nav: "Next decision",
    theme: "dark",
    minutes: 1,
    title:
      "Fund one pilot with a holdout. Decide on evidence, not on attribution.",
    message:
      "The request is small: one eight-week pilot, one product team and rules agreed before the first invitation.",
    points: [
      "Protect paid volume during the test.",
      "Measure purchases that are truly new.",
      "Expand only above the agreed return.",
    ],
    notes:
      "Close with the request and the rule. Then invite questions in the lab.",
    sources: ["judgement"],
  },
].map((slide, index) => ({ ...slide, number: index + 1 }));

export const totalMinutes = slides.reduce(
  (sum, slide) => sum + slide.minutes,
  0,
);
export const partOf = (slide) => parts.find((part) => part.id === slide.part);
