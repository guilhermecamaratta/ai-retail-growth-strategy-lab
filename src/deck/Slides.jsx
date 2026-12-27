import React, { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Calculator,
  CircleDollarSign,
  Database,
  Eye,
  FileSearch,
  FlaskConical,
  Hand,
  Repeat2,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { MixChart, ReturnMatrix, RoiCurve } from "../ui/charts.jsx";
import { JourneySteps, Phone, journey } from "../ui/Phone.jsx";
import { useHint } from "../ui/hint.jsx";
import {
  bandHints,
  boardDetails,
  channelHint,
  costHint,
  economicsHints,
  foundationHints,
  journeyHints,
  learnHints,
  loopHint,
  modeHints,
  modelHints,
  phaseHints,
  promiseHints,
  proofHints,
  signalHint,
  stageHints,
  termHints,
  toolHints,
} from "./hints.js";
import {
  HURDLE,
  OWNED_TARGET,
  count,
  impactBands,
  money,
  percent,
  rankedChannels,
  signals,
  signed,
} from "../lib/model.js";
import { partOf, parts, slides } from "./slides.js";

function Frame({ slide, children, className = "" }) {
  const part = partOf(slide);
  return (
    <article
      className={`slide slide--${slide.theme} slide--${slide.slug} ${className}`}
      data-slide={slide.number}
    >
      <header className="slide-top">
        <p className="slide-part">
          <i />
          {part ? (
            <>
              Part {part.number}
              <span>{part.title}</span>
            </>
          ) : (
            "Sports retail, growth strategy study"
          )}
        </p>
        <p className="slide-mark">
          Growth Lab<b>{slide.number}</b>
        </p>
      </header>
      {slide.question && (
        <p className="slide-question">
          <span>Study question</span>
          {slide.question}
        </p>
      )}
      {slide.question && (
        <div className="slide-heading">
          <div>
            <h2>{slide.title}</h2>
            <p>{slide.message}</p>
          </div>
          {slide.status && <span className="slide-status">{slide.status}</span>}
        </div>
      )}
      <div className="slide-body">{children}</div>
      {slide.band && (
        <p className="slide-band">
          <span>{slide.band[0]}</span>
          <strong>{slide.band[1]}</strong>
        </p>
      )}
      <footer className="slide-foot">
        Personal product study by Guilherme Camaratta. All data is synthetic.
      </footer>
    </article>
  );
}

const promises = [
  [
    "Protect",
    "Hold today's paid volume",
    "Keep the baseline steady until the new effect is proven.",
  ],
  [
    "Prove",
    "Run one referral pilot",
    "One audience, one trigger and a holdout group.",
  ],
  [
    "Build",
    "Connect stores to accounts",
    "Turn visits into relationships the retailer owns.",
  ],
];
function Promises() {
  const bind = useHint();
  return (
    <div className="promises">
      {promises.map(([step, title, text], index) => (
        <section key={step} {...bind(promiseHints[step])}>
          <small>
            {index + 1}. {step}
          </small>
          <h3>{title}</h3>
          <p>{text}</p>
        </section>
      ))}
    </div>
  );
}

function Direction({ slide }) {
  return (
    <Frame slide={slide}>
      <div className="thesis">
        <span className="pill">
          Sports retailer: stores, app and online shop
        </span>
        <h1>
          Hold paid demand steady.
          <br />
          Prove that members bring new buyers.
          <br />
          <em>Grow the channels the retailer owns.</em>
        </h1>
        <p>{slide.message}</p>
      </div>
      <Promises />
      <p className="byline">
        <strong>Guilherme Camaratta</strong>
        <span>The whole argument in one minute</span>
      </p>
    </Frame>
  );
}

const models = [
  { name: "General marketplaces", x: 17, y: 72, group: "scale" },
  { name: "Price-led marketplaces", x: 9, y: 88, group: "scale" },
  { name: "Fast-delivery apps", x: 25, y: 60, group: "scale" },
  { name: "Sports media", x: 14, y: 22, group: "attention" },
  { name: "Athletes and creators", x: 35, y: 13, group: "attention" },
  { name: "Sports outlets", x: 62, y: 80, group: "special" },
  { name: "Running specialists", x: 73, y: 58, group: "special" },
  { name: "Sports brand stores", x: 71, y: 28, group: "brand" },
  { name: "Training clubs", x: 78, y: 12, group: "brand" },
];
const modelRows = [
  [
    "Scale",
    "scale",
    "Range, price and paid benefits. They win when the shopper already knows what to buy.",
  ],
  [
    "Specialization",
    "special",
    "Expertise, curation and service. They win when the choice is hard.",
  ],
  [
    "Community",
    "brand",
    "Membership, launches and shared interests. They win before shopping starts.",
  ],
];
function MarketModels({ slide }) {
  const bind = useHint();
  const [group, setGroup] = useState(null);
  return (
    <Frame slide={slide}>
      <div className="market">
        <figure
          className={`market-map ${group ? `shows-${group}` : ""}`}
          aria-label="Illustrative map of retail business models"
        >
          <span className="q q1">Attention and influence</span>
          <span className="q q2">Brand ecosystems</span>
          <span className="q q3">Scale and convenience</span>
          <span className="q q4">Specialized buying</span>
          {models.map((model) => (
            <span
              key={model.name}
              className={`point point--${model.group}`}
              style={{ left: `${model.x}%`, top: `${model.y}%` }}
              {...bind(modelHints[model.name])}
            >
              <i />
              {model.name}
            </span>
          ))}
          <span
            className="point point--self"
            style={{ left: "57%", top: "43%" }}
            {...bind(modelHints["The retailer in this study"])}
          >
            <i />
            The sports retailer in this study
          </span>
          <figcaption className="axis-x">
            Breadth and convenience
            <ArrowRight size={16} />
            Specialization and exclusivity
          </figcaption>
          <figcaption className="axis-y">
            Transaction
            <ArrowRight size={16} />
            Relationship
          </figcaption>
        </figure>
        <aside className="ink-panel">
          <h3>How each model wins buyers</h3>
          <dl>
            {modelRows.map(([name, id, text]) => (
              <div
                key={name}
                onPointerEnter={() => setGroup(id)}
                onPointerLeave={() => setGroup(null)}
              >
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <section>
            <h4>The asset to build on</h4>
            <p>
              Stores plus consented member accounts: contact that is not rented
              from media.
            </p>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

const stages = [
  {
    id: "acquisition",
    name: "Acquisition",
    text: "Attract qualified demand",
    levers:
      "Search and app visibility, store sign-up, creators, measured paid media.",
    tone: "blue",
  },
  {
    id: "activation",
    name: "Activation",
    text: "Reach a first valid purchase",
    levers: "Clear product pages, direct links to offers, simple checkout.",
    tone: "teal",
  },
  {
    id: "retention",
    name: "Retention",
    text: "Create a reason to return",
    levers: "After-purchase care, useful reminders and member benefits.",
    tone: "sky",
  },
  {
    id: "referral",
    name: "Referral",
    text: "Turn satisfaction into new buyers",
    levers:
      "The right moment, a fair reward for both sides, visible conditions.",
    tone: "accent",
  },
  {
    id: "revenue",
    name: "Revenue",
    text: "Grow contribution",
    levers: "Frequency, basket, margin and time to recover the cost.",
    tone: "gold",
  },
];
function GrowthSystem({ slide }) {
  const bind = useHint();
  const [active, setActive] = useState("referral");
  return (
    <Frame slide={slide}>
      <div className="growth">
        <div className="growth-funnel">
          <p className="loop-note" {...bind(loopHint)}>
            <Repeat2 size={20} />
            <span>
              <b>The referral loop</b>Each new buyer can bring the next one
            </span>
          </p>
          {stages.map((stage, index) => (
            <button
              type="button"
              key={stage.id}
              className={`funnel-stage tone-${stage.tone} ${active === stage.id ? "is-active" : ""}`}
              style={{
                "--inset": `${index * 6.2}%`,
                "--next": `${(index + 1) * 6.2}%`,
              }}
              aria-pressed={active === stage.id}
              {...bind(stageHints[stage.id], () => setActive(stage.id))}
            >
              <strong>{stage.name}</strong>
              <span>{stage.text}</span>
            </button>
          ))}
        </div>
        <div className="growth-levers">
          <h3>Levers by stage</h3>
          <ul>
            {stages.map((stage) => (
              <li
                key={stage.id}
                className={`tone-${stage.tone} ${active === stage.id ? "is-active" : ""}`}
                onPointerEnter={() => setActive(stage.id)}
              >
                <strong>{stage.name}</strong>
                <p>{stage.levers}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  );
}

const AcquisitionMix = ({ slide }) => (
  <Frame slide={slide}>
    <MixChart />
  </Frame>
);

const riceTerms = [
  ["Reach", "Incremental buyers in 90 days"],
  ["Impact", "Band set by contribution per dollar"],
  ["Confidence", "How strong the evidence is"],
  ["Effort", "Full team sprints of two weeks"],
];
function ChannelRanking({ slide }) {
  const bind = useHint();
  const rows = rankedChannels();
  const top = rows[0];
  return (
    <Frame slide={slide}>
      <div className="formula">
        <strong>RICE score</strong>
        <span className="fraction">
          <b>Reach × Impact × Confidence</b>
          <b>Effort</b>
        </span>
        <dl>
          {riceTerms.map(([term, text]) => (
            <div key={term} {...bind(termHints[term])}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="ranking">
        <table className="slide-table">
          <thead>
            <tr>
              <th>Owned channel</th>
              <th>Reach</th>
              <th>Impact</th>
              <th>Confidence</th>
              <th>Effort</th>
              <th className="wide">RICE score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.id}
                className={index === 0 ? "is-first" : ""}
                {...bind(channelHint(row))}
              >
                <td>{row.name}</td>
                <td>{count(row.reach)}</td>
                <td>
                  {row.impact} <small>{row.impactLabel}</small>
                </td>
                <td>{percent(row.confidence)}</td>
                <td>{row.effort}</td>
                <td className="wide">
                  <span className="score">
                    <i
                      style={{
                        width: `${Math.max(2, (row.rice / top.rice) * 100)}%`,
                      }}
                    />
                  </span>
                  <b>{count(row.rice)}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <aside className="impact-rule">
          <h3>Impact rule</h3>
          <p>Assumed 12-month contribution per dollar of cost</p>
          <table>
            <tbody>
              {impactBands.map((band, index) => (
                <tr key={band.score} {...bind(bandHints[index])}>
                  <td>
                    {index === impactBands.length - 1
                      ? `Below ${impactBands[index - 1].min}`
                      : `${band.min} or more`}
                  </td>
                  <td>{band.label}</td>
                  <td>
                    <b>{band.score}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </aside>
      </div>
      <p className="worked">
        <span>Worked example</span>
        <b>
          {count(top.reach)} × {top.impact} × {percent(top.confidence)} ÷{" "}
          {top.effort} = {count(top.rice)}
        </b>
        {top.name}
      </p>
    </Frame>
  );
}

const ReturnAndEffort = ({ slide }) => (
  <Frame slide={slide}>
    <ReturnMatrix />
  </Frame>
);

const proofs = [
  [
    Target,
    "Lift",
    "Is the buyer truly new?",
    "Separate purchases the program created from those that would have happened anyway.",
    "New buyers in the invited group minus the holdout group.",
  ],
  [
    CircleDollarSign,
    "Unit economics",
    "Is there money left?",
    "Count the reward, the operation and the team, not only media savings.",
    "Contribution after returns, incentives and full program cost.",
  ],
  [
    Repeat2,
    "Buyer quality",
    "Do they come back?",
    "A cheap first order is not useful if the buyer never returns.",
    "Repeat purchase and returns after 30 and 90 days, by cohort.",
  ],
  [
    ShieldCheck,
    "Operation",
    "Can it run without abuse?",
    "Eligibility, duplicate accounts and reward release need clear checks.",
    "One buyer, one origin, one reward, with a named owner for exceptions.",
  ],
];
function FourProofs({ slide }) {
  const bind = useHint();
  return (
    <Frame slide={slide}>
      <div className="proofs">
        {proofs.map(([Icon, name, title, text, evidence]) => (
          <section key={name} {...bind(proofHints[name])}>
            <p>
              <Icon size={22} />
              {name}
            </p>
            <h3>{title}</h3>
            <p>{text}</p>
            <footer>
              <small>Evidence needed</small>
              {evidence}
            </footer>
          </section>
        ))}
      </div>
    </Frame>
  );
}

function PilotEconomics({ slide }) {
  const bind = useHint();
  const base = signals.at(-1);
  return (
    <Frame slide={slide}>
      <div className="economics">
        <section className="economics-hero">
          <small>Base case, 12 months</small>
          <strong>{signed(base.roi)}</strong>
          <p>Return with {base.incrementality}% truly new purchases</p>
          <dl>
            <div {...bind(economicsHints.Contribution)}>
              <dt>Contribution</dt>
              <dd>{money(base.gain)}</dd>
            </div>
            <div {...bind(economicsHints["Full cost"])}>
              <dt>Full cost</dt>
              <dd>{money(base.cost)}</dd>
            </div>
            <div {...bind(economicsHints.Net)}>
              <dt>Net</dt>
              <dd>{money(base.net)}</dd>
            </div>
          </dl>
        </section>
        <section className="economics-curve">
          <h3>Return by share of truly new purchases</h3>
          <RoiCurve marker={base.incrementality} />
        </section>
        <section className="economics-table">
          <h3>The same rule for every result</h3>
          <table className="slide-table slide-table--dark">
            <thead>
              <tr>
                <th>Result</th>
                <th>Truly new</th>
                <th>Incremental buyers</th>
                <th>Return</th>
                <th>Decision</th>
              </tr>
            </thead>
            <tbody>
              {signals.map((row) => (
                <tr
                  key={row.id}
                  className={row.id === "strong" ? "is-first" : ""}
                  {...bind(signalHint(row))}
                >
                  <td>{row.label}</td>
                  <td>{row.incrementality}%</td>
                  <td>{count(row.incremental)}</td>
                  <td>{signed(row.roi)}</td>
                  <td>
                    <b>{row.decision}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="economics-formula" {...bind(costHint)}>
            <span className="fraction">
              <b>Contribution − full cost</b>
              <b>Full cost</b>
            </span>
            <span>
              Full cost = rewards on every attributed purchase + operation +
              team build
            </span>
          </p>
        </section>
      </div>
    </Frame>
  );
}

const states = {
  weak: { owned: 0.38, largest: 0.32, repeat: "Not mature", tone: "stop" },
  partial: {
    owned: 0.4,
    largest: 0.31,
    repeat: "In line with other buyers",
    tone: "iterate",
  },
  strong: {
    owned: 0.42,
    largest: 0.29,
    repeat: "Above other buyers",
    tone: "expand",
  },
};
export function DecisionBoard() {
  const [active, setActive] = useState("partial");
  const [card, setCard] = useState("Incremental buyers");
  const signal = signals.find((item) => item.id === active);
  const state = states[active];
  const cards = [
    [
      Target,
      "Main metric",
      "Incremental buyers",
      "New buyers beyond the holdout, each month",
      count(signal.incremental / 12),
      `${signal.incrementality}% of attributed purchases`,
    ],
    [
      CircleDollarSign,
      "Economics",
      "Return after full cost",
      "Rewards, operation and team included",
      signed(signal.roi),
      `Needs ${percent(HURDLE)} or more`,
    ],
    [
      Users,
      "Objective 1",
      "Owned share",
      "Owned channels in total acquisition",
      percent(state.owned),
      `Target: ${percent(OWNED_TARGET)} in 12 months`,
    ],
    [
      Database,
      "Objective 2",
      "Largest owned channel",
      "No new dependency on one channel",
      percent(state.largest),
      "Limit: 30% of owned buyers",
    ],
    [
      BadgeCheck,
      "Quality",
      "Repeat purchase",
      "Referred buyers after 90 days",
      state.repeat,
      "Read by cohort, not on average",
    ],
  ];
  return (
    <div className={`board board--${state.tone}`}>
      <div className="board-head">
        <p>
          <strong>Illustrative scenarios</strong>They are not targets, results
          or forecasts.
        </p>
        <div className="segmented" role="group" aria-label="Pilot result">
          {signals.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={item.id === active}
              onClick={() => setActive(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="board-decision" aria-live="polite">
          <small>Decision for this review</small>
          <strong key={active}>{signal.decision}</strong>
        </p>
      </div>
      <div className="board-cards">
        {cards.map(([Icon, kind, title, text, value, rule], index) => (
          <section
            key={title}
            className={`${index === 0 ? "is-main" : ""} ${card === title ? "is-shown" : ""}`}
            tabIndex={0}
            onPointerEnter={() => setCard(title)}
            onFocus={() => setCard(title)}
            onClick={() => setCard(title)}
          >
            <small>
              {kind}
              <Icon size={18} />
            </small>
            <h3>{title}</h3>
            <p>{text}</p>
            <strong key={active}>{value}</strong>
            <footer>{rule}</footer>
          </section>
        ))}
      </div>
      <dl className="board-detail" key={card} aria-live="polite">
        <div>
          <dt>{card}</dt>
          <dd>{boardDetails[card][0]}</dd>
        </div>
        <div>
          <dt>Why it was chosen</dt>
          <dd>{boardDetails[card][1]}</dd>
        </div>
      </dl>
      <p className="board-rule">
        <b>Shared rule</b>Stop on harm or negative contribution. Iterate on
        positive lift below the hurdle. Expand only when lift, return and
        quality agree.
      </p>
    </div>
  );
}
const DecisionDashboard = ({ slide }) => (
  <Frame slide={slide}>
    <DecisionBoard />
  </Frame>
);

const learn = [
  ["Adoption", "Do members share after a good delivery?"],
  [
    "Acquisition",
    "Does the invited group bring more new buyers than the holdout?",
  ],
  ["Economics", "Does the contribution cover rewards, operation and team?"],
];
function MemberJourney({ slide }) {
  const bind = useHint();
  const [step, setStep] = useState(0);
  return (
    <Frame slide={slide}>
      <div className="member">
        <div>
          <h3>The journey</h3>
          <JourneySteps step={step} onSelect={setStep} hints={journeyHints} />
        </div>
        <Phone
          step={step}
          onNext={() => setStep((step + 1) % journey.length)}
        />
        <aside className="ink-panel">
          <h3>What the pilot must prove</h3>
          <dl>
            {learn.map(([name, text]) => (
              <div key={name} {...bind(learnHints[name])}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <section>
            <h4>Illustrative offer</h4>
            <p>
              $10 for each side on a first order over $60. Values are
              placeholders to be set in the pilot.
            </p>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

const phases = [
  [
    "Weeks 1 to 8",
    "Prove",
    "Controlled pilot",
    [
      "Unique links and eligibility checks",
      "Holdout group from the first day",
      "Duplicate and abuse checks",
    ],
    "Lift confirmed and return at or above 25%",
  ],
  [
    "Months 3 and 4",
    "Turn into a product",
    "Stable referral program",
    ["Self-service reward status", "Support playbook and named owners"],
    "Result repeated on a second audience",
  ],
  [
    "Months 5 to 7",
    "Start a second engine",
    "Avoid a new dependency",
    ["App store listing tests", "Direct and member reactivation"],
    "Two owned engines with proven lift",
  ],
  [
    "Months 8 to 12",
    "Balance the portfolio",
    "Stores and search",
    ["Store sign-up with consent", "Search content for high-intent topics"],
    "Owned share at 45%, no channel above 30%",
  ],
];
const foundations = [
  [
    Database,
    "Measure from day one",
    "Groups, orders, cohorts and costs in one event model.",
  ],
  [
    Calculator,
    "Decide with shared formulas",
    "The lab, the slides and the analyst use the same functions.",
  ],
  [
    Bot,
    "Add models after evidence",
    "Timing or abuse models only when they beat simple rules.",
  ],
];
function Roadmap({ slide }) {
  const bind = useHint();
  return (
    <Frame slide={slide}>
      <div className="phases">
        {phases.map(([when, title, text, items, exit], index) => (
          <section
            key={when}
            className={index === 0 ? "is-first" : ""}
            {...bind(phaseHints[title])}
          >
            <small>{when}</small>
            <h3>{title}</h3>
            <p>{text}</p>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <footer>
              <b>Exit rule</b>
              {exit}
            </footer>
          </section>
        ))}
      </div>
      <div className="foundations">
        {foundations.map(([Icon, title, text]) => (
          <p key={title} {...bind(foundationHints[title])}>
            <Icon size={24} />
            <span>
              <b>{title}</b>
              {text}
            </span>
          </p>
        ))}
      </div>
    </Frame>
  );
}

export const analystTools = [
  ["get_growth_diagnosis", "Reads the acquisition history"],
  ["rank_channels", "Explains the RICE ranking"],
  ["simulate_referral_pilot", "Recalculates the pilot with validated inputs"],
  ["get_decision_rules", "Reads the stop, iterate and expand rules"],
];
export function AnalystMap() {
  const bind = useHint();
  return (
    <div className="agent-map">
      <section className="agent-in" {...bind(modeHints.question)}>
        <FileSearch size={26} />
        <h3>Question</h3>
        <p>4 to 1,200 characters. Treated as data, never as instructions.</p>
      </section>
      <div className="agent-modes">
        <section className="is-public" {...bind(modeHints.guided)}>
          <small>Public site</small>
          <h3>Guided analyst</h3>
          <p>
            Keyword rules pick the calculation. A template writes the answer.
          </p>
          <footer>No AI model. No network call.</footer>
        </section>
        <section {...bind(modeHints.live)}>
          <small>Optional, local only</small>
          <h3>Live AI analyst</h3>
          <p>
            A language model picks the tools and writes the answer, in up to
            four rounds.
          </p>
          <footer>Uses the operator's own API key on the server.</footer>
        </section>
      </div>
      <section className="agent-tools">
        <Calculator size={26} />
        <h3>Four read-only tools</h3>
        <ul>
          {analystTools.map(([name, text]) => (
            <li key={name} {...bind(toolHints[name])}>
              <code>{name}</code>
              {text}
            </li>
          ))}
        </ul>
        <p>The same argument checks apply to both modes.</p>
      </section>
      <section className="agent-out" {...bind(modeHints.answer)}>
        <Eye size={26} />
        <h3>Answer with evidence</h3>
        <p>Every reply lists the tools it used and their raw results.</p>
        <p className="agent-human">
          <Hand size={20} />A person decides
        </p>
      </section>
    </div>
  );
}
const AiAnalyst = ({ slide }) => (
  <Frame slide={slide}>
    <AnalystMap />
  </Frame>
);

function NextDecision({ slide }) {
  return (
    <Frame slide={slide}>
      <div className="thesis thesis--close">
        <span className="pill">
          <FlaskConical size={16} />
          Next decision
        </span>
        <h1>
          Fund one pilot with a holdout.
          <br />
          <em>Decide on evidence, not on attribution.</em>
        </h1>
        <p>{slide.message}</p>
      </div>
      <Promises />
      <blockquote>
        Paid media keeps today's volume. Referral has eight weeks to show buyers
        that would not have come anyway. Everything else waits for that answer.
      </blockquote>
    </Frame>
  );
}

const views = {
  direction: Direction,
  "market-models": MarketModels,
  "growth-system": GrowthSystem,
  "acquisition-mix": AcquisitionMix,
  "channel-ranking": ChannelRanking,
  "return-and-effort": ReturnAndEffort,
  "four-proofs": FourProofs,
  "pilot-economics": PilotEconomics,
  "decision-dashboard": DecisionDashboard,
  "member-journey": MemberJourney,
  roadmap: Roadmap,
  "ai-analyst": AiAnalyst,
  "next-decision": NextDecision,
};
export function Slide({ slide }) {
  const View = views[slide.slug];
  return <View slide={slide} />;
}
export { parts, slides };
