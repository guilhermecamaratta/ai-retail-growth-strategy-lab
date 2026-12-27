import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Info,
  List,
  Maximize2,
  X,
  Check,
  ShieldCheck,
  Users,
  GitBranch,
  Bot,
  FlaskConical,
} from "lucide-react";
import config from "./config.json";
import { snapshot, scenario, percent, count, money } from "./domain.js";
export const deck = [
  ["Executive direction", "The product decision in one picture", "Strategy"],
  [
    "Understand the baseline",
    "Separate synthetic observations from assumed effects.",
    "Diagnosis",
  ],
  [
    "Prioritize the opportunity",
    "Use evidence, effort and operating constraints together.",
    "Prioritization",
  ],
  [
    "Model the economics",
    "Make every assumption visible before discussing scale.",
    "Decision model",
  ],
  [
    "Design the product workflow",
    "Every transition has an owner and a decision boundary.",
    "Execution",
  ],
  [
    "Use AI as a bounded analyst",
    "Read, calculate and explain. Never execute business actions.",
    "AI agent",
  ],
  [
    "Protect the operating boundary",
    "Evidence and human accountability come before automation.",
    "Guardrails",
  ],
  [
    "Sequence learning before scale",
    "A narrow pilot, a controlled read and explicit stop conditions.",
    "Roadmap",
  ],
  [
    "Make the next decision testable",
    "A personal study with synthetic data and an inspectable implementation.",
    "Recommendation",
  ],
].map(([title, message, group], i) => ({
  number: i + 1,
  title,
  message,
  group,
}));
const summary = snapshot();
const direction = {
  growth: [
    "Protect the acquisition baseline.",
    "Prove referral-led growth.",
    "Diversify demand through product-led loops.",
  ],
  payments: [
    "Diagnose the decline pattern.",
    "Prioritize a bounded intervention.",
    "Protect customer and risk outcomes.",
  ],
  partners: [
    "A partner experience that adapts",
    "the path to each issue,",
    "with verified context and human oversight.",
  ],
};
function Chart() {
  const series = summary.months?.map((m) => m.approvalRate) || [
    0.81, 0.83, 0.82, 0.85, 0.84, 0.87,
  ];
  const min = 0.6,
    max = 0.92;
  return (
    <svg
      className="deck-trend"
      viewBox="0 0 680 330"
      aria-label="Synthetic monthly study trend"
    >
      <g>
        {[0.6, 0.7, 0.8, 0.9].map((y) => (
          <g key={y}>
            <line
              x1="40"
              y1={270 - ((y - min) / (max - min)) * 230}
              x2="620"
              y2={270 - ((y - min) / (max - min)) * 230}
              stroke="currentColor"
              opacity=".12"
            />
            <text x="0" y={275 - ((y - min) / (max - min)) * 230}>
              {Math.round(y * 100)}%
            </text>
          </g>
        ))}
      </g>
      <polyline
        points={series
          .map(
            (v, i) =>
              `${55 + i * 105},${270 - ((v - min) / (max - min)) * 230}`,
          )
          .join(" ")}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {series.map((v, i) => (
        <g key={i}>
          <circle
            cx={55 + i * 105}
            cy={270 - ((v - min) / (max - min)) * 230}
            r="6"
            fill="var(--accent)"
          />
          <text x={55 + i * 105} y="315" textAnchor="middle">
            M{i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
function Stat({ label, value }) {
  return (
    <div className="deck-stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
function Cover() {
  if (config.kind === "payments")
    return (
      <div className="payment-answer">
        <div className="answer-list">
          {[
            [
              "The signal",
              "A merchant-level online pattern warrants investigation.",
            ],
            [
              "The diagnosis",
              "Segment attempts and decline reasons before inferring a cause.",
            ],
            [
              "The intervention",
              "Test prevention within a defined eligible pool.",
            ],
            [
              "The recommendation",
              "Assign an owner, monitor guardrails and measure the result.",
            ],
          ].map(([h, p]) => (
            <section key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </section>
          ))}
        </div>
        <div className="answer-chart">
          <p>
            Synthetic approval trend{" "}
            <small>Ratio of totals · six generated periods</small>
          </p>
          <Chart />
          <div className="deck-stats">
            <Stat value={count(summary.attempts)} label="Synthetic attempts" />
            <Stat
              value={percent(summary.approvalRate)}
              label="Approval by count"
            />
            <Stat
              value={count(summary.cardStatus)}
              label="Card-status declines"
            />
          </div>
        </div>
      </div>
    );
  if (config.kind === "partners")
    return (
      <div className="partner-cover">
        <div className="partner-cover-copy">
          <span className="deck-pill">PERSONAL PRODUCT VISION</span>
          <h2>
            {direction.partners.map((x, i) => (
              <span key={x} className={i === 2 ? "deck-accent" : ""}>
                {x}{" "}
              </span>
            ))}
          </h2>
          <p>
            Start with assisted clarification. Use an evidence-aware diagnostic
            and deterministic rules to guide the safest support path. AI helps
            the operator; it never changes commercial terms.
          </p>
          <div className="cover-outcomes">
            <span>
              <Check />
              Preserve human help
            </span>
            <span>
              <Check />
              Verify resolution
            </span>
            <span>
              <Check />
              Protect financial trust
            </span>
          </div>
        </div>
        <div className="partner-orbit">
          <div className="orbit one" />
          <div className="orbit two" />
          <div className="orbit three" />
          <div className="orbit-core">
            Verified
            <br />
            <strong>context</strong>
          </div>
          <div className="orbit-label top">Partner request</div>
          <div className="orbit-label left">Human oversight</div>
          <div className="orbit-label bottom">Outcome evidence</div>
          <div className="orbit-card">
            <ShieldCheck />
            <strong>Financial integrity</strong>
            <span>Hard stop · named owner</span>
          </div>
        </div>
      </div>
    );
  return (
    <div className="retail-cover">
      <div className="deck-cover-top">
        PERSONAL PRODUCT STUDY · GROWTH STRATEGY
      </div>
      <div className="retail-thesis">
        <span className="deck-pill">STRATEGIC DIRECTION</span>
        <h2>
          {direction.growth.map((x, i) => (
            <span key={x} className={i === 2 ? "deck-accent" : ""}>
              {x}
            </span>
          ))}
        </h2>
        <p>
          A bounded referral pilot starts the diversification journey without
          sacrificing baseline acquisition volume.
        </p>
      </div>
      <div className="deck-triptych">
        {[
          [
            "01 / PROTECT",
            "Preserve the existing baseline",
            "Keep volume and unit economics visible.",
          ],
          [
            "02 / TEST",
            "Prove the referral mechanism",
            "One defined cohort, a holdout and clear stop rules.",
          ],
          [
            "03 / BUILD",
            "Connect physical and digital journeys",
            "Evaluate the next loop after causal evidence.",
          ],
        ].map(([n, h, p]) => (
          <article key={n}>
            <span>{n}</span>
            <h3>{h}</h3>
            <p>{p}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
function Baseline() {
  if (config.kind === "payments")
    return (
      <>
        <div className="deck-stats large">
          <Stat value={count(summary.attempts)} label="Attempts" />
          <Stat value={count(summary.declined)} label="Declines" />
          <Stat
            value={percent(summary.amountApprovalRate)}
            label="Approval by value"
          />
        </div>
        <div className="deck-two">
          <div>
            <h3>One attempt. One outcome.</h3>
            <p>
              Approved, card status, limit and risk outcomes partition the
              synthetic attempt population. Approval rates use ratios of totals.
            </p>
            <div className="deck-reasons">
              {[
                ["Card status", summary.cardStatus],
                ["Limit", summary.limit],
                ["Risk", summary.risk],
              ].map(([n, v]) => (
                <div key={n}>
                  <span>{n}</span>
                  <b>{count(v)}</b>
                  <i style={{ width: `${(v / summary.declined) * 100}%` }} />
                </div>
              ))}
            </div>
          </div>
          <Chart />
        </div>
      </>
    );
  if (config.kind === "partners")
    return (
      <div className="deck-two">
        <div>
          <h3>
            One journey.
            <br />
            Different support needs.
          </h3>
          <p>
            A common support path can obscure differences in authority, issue
            severity and evidence quality. A generated backlog is a stock of
            cases, not an arrival rate.
          </p>
          <div className="deck-stats">
            <Stat value={summary.partners} label="Fictional partners" />
            <Stat value={summary.cases} label="Synthetic backlog" />
          </div>
        </div>
        <div className="deck-stack">
          {[
            [
              "Evidence first",
              `${summary.evidenceGaps} profiles have missing or stale evidence.`,
            ],
            [
              "Financial trust",
              `${summary.financialExceptions} financial exception requires specialist review.`,
            ],
            [
              "Accountability",
              "A named owner and verified outcome are required.",
            ],
          ].map(([h, p]) => (
            <article key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </div>
    );
  return (
    <>
      <div className="deck-stats large">
        <Stat value={count(summary.visits)} label="Synthetic visits" />
        <Stat value={count(summary.buyers)} label="Synthetic buyers" />
        <Stat
          value={money(summary.blendedCAC)}
          label="Blended acquisition cost"
        />
      </div>
      <div className="deck-two">
        <div>
          <h3>
            Protect what works.
            <br />
            Test what could diversify it.
          </h3>
          <p>
            Channel conversion, cost and reach describe the fixture baseline.
            They do not prove the incrementality of a new growth initiative.
          </p>
        </div>
        <div className="deck-channel-bars">
          {summary.channels.map((r) => (
            <div key={r.id}>
              <span>{r.name}</span>
              <i style={{ width: `${(r.buyers / 650) * 70}%` }} />
              <b>{count(r.buyers)}</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
function Priorities() {
  const rows =
    config.kind === "growth"
      ? summary.channels.map((r) => [
          r.name,
          count(r.reach),
          percent(r.confidence),
          `${r.effort} sprints`,
          count(r.rice),
        ])
      : config.kind === "payments"
        ? summary.merchants.map((m) => [
            m.name,
            count(m.attempts),
            percent(m.approvalRate),
            m.approvalRate < 0.8 ? "Investigate" : "Monitor",
            "Synthetic",
          ])
        : summary.profiles
            .slice(0, 6)
            .map((p) => [
              p.name,
              p.segment,
              p.health.score === null ? "Withheld" : p.health.score,
              p.routing.route,
              "Synthetic",
            ]);
  return (
    <>
      <p className="deck-lead">
        {config.kind === "growth"
          ? "Prioritization informs the decision. A diversification experiment remains distinct from preserving the paid baseline."
          : config.kind === "payments"
            ? "A merchant comparison isolates where to investigate. It does not establish why approval changed."
            : "Routing precedence protects access and financial integrity before using a diagnostic score."}
      </p>
      <table className="deck-table">
        <thead>
          <tr>
            {(config.kind === "growth"
              ? ["Opportunity", "90-day reach", "Confidence", "Effort", "RICE"]
              : config.kind === "payments"
                ? ["Merchant", "Attempts", "Approval", "Action", "Evidence"]
                : ["Partner", "Segment", "Health", "Proposed route", "Evidence"]
            ).map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="deck-takeaway">
        Decision rule: use the ranking alongside evidence quality, strategic
        constraints and downside risk.
      </div>
    </>
  );
}
function Economics() {
  const p = scenario();
  const values =
    config.kind === "growth"
      ? [
          [count(p.attributed), "Attributed buyers"],
          [count(p.incremental), "Incremental buyers"],
          [money(p.net), "Net contribution"],
        ]
      : config.kind === "payments"
        ? [
            [count(p.additionalApprovals), "Additional approvals"],
            [percent(p.newApprovalRate), "Modeled approval"],
            [money(p.cost), "Intervention cost"],
          ]
        : [
            [count(p.assisted), "Assisted cases"],
            [count(p.verified), "Verified completions"],
            [money(p.net), "Net monthly value"],
          ];
  return (
    <>
      <div className="deck-stats large">
        {values.map(([v, l]) => (
          <Stat key={l} value={v} label={l} />
        ))}
      </div>
      <div className="deck-two">
        <div>
          <h3>
            Coverage × effect
            <br />
            is an assumption.
          </h3>
          <p>
            Default coverage is 35%; default effect is 25%. Change both inputs
            in the decision lab. A modeled outcome is not a measured result.
          </p>
        </div>
        <div className="deck-stack">
          {config.assumptions.map((t, i) => (
            <article key={t}>
              <span>ASSUMPTION {i + 1}</span>
              <p>{t}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
function WorkflowSlide() {
  return (
    <>
      <div className="deck-flow">
        {config.workflow.map((x, i) => (
          <article key={x}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <GitBranch />
            <p>{x}</p>
            {i < config.workflow.length - 1 && (
              <ArrowRight className="flow-arrow" />
            )}
          </article>
        ))}
      </div>
      <div className="deck-two workflow-bottom">
        <div>
          <h3>
            Visible state.
            <br />
            Explicit authority.
          </h3>
          <p>
            The prototype can show a transition without executing a message,
            reward, payment or contract change.
          </p>
        </div>
        <div className="deck-takeaway">
          A product workflow must show the next action, the accountable owner,
          the evidence required and the reason to stop.
        </div>
      </div>
    </>
  );
}
function AgentSlide() {
  return (
    <>
      <div className="deck-two">
        <div>
          <span className="deck-pill">READ-ONLY INTELLIGENCE</span>
          <h3>
            An analyst with tools.
            <br />
            Not an execution engine.
          </h3>
          <p>
            A model selects an allowlisted tool. The server validates the
            arguments and returns deterministic results for an explanation.
          </p>
          <div className="cover-outcomes">
            <span>
              <Check />
              Metrics grounded in fixtures
            </span>
            <span>
              <Check />
              Scenario calculations
            </span>
            <span>
              <Check />
              Inspectable evidence
            </span>
          </div>
        </div>
        <div className="agent-slide-stack">
          <article>
            <Bot />
            <div>
              <h3>OpenAI API analyst</h3>
              <p>Optional live mode with your server-side configuration.</p>
            </div>
          </article>
          <article>
            <FlaskConical />
            <div>
              <h3>Two bounded tools</h3>
              <p>get_case_summary · compare_scenario</p>
            </div>
          </article>
          <article>
            <ShieldCheck />
            <div>
              <h3>Human judgment remains in charge</h3>
              <p>No business action, arbitrary code or private data access.</p>
            </div>
          </article>
        </div>
      </div>
      <div className="deck-takeaway">
        Without credentials, guided mode is a clearly labeled deterministic
        demonstration. Live provider calls are tested with mocks.
      </div>
    </>
  );
}
function Guardrails() {
  return (
    <div className="deck-three">
      {config.guardrails.map((text, i) => (
        <article key={text}>
          <span>0{i + 1} / HARD BOUNDARY</span>
          <ShieldCheck />
          <h3>
            {
              [
                "Preserve the denominator",
                "Protect the decision",
                "Keep an accountable owner",
              ][i]
            }
          </h3>
          <p>{text}</p>
        </article>
      ))}
    </div>
  );
}
function Roadmap() {
  return (
    <>
      <div className="deck-three">
        {[
          [
            "DISCOVER",
            "Establish the baseline",
            "Validate the problem, definitions, eligibility and operating owners.",
          ],
          [
            "TEST",
            "Run a bounded pilot",
            "Predeclare assumptions, decision criteria and harm-based stop rules.",
          ],
          [
            "DECIDE",
            "Scale or reverse",
            "Review controlled evidence, economics and verified outcomes before scaling.",
          ],
        ].map(([n, h, p]) => (
          <article key={n}>
            <span>{n}</span>
            <h3>{h}</h3>
            <p>{p}</p>
          </article>
        ))}
      </div>
      <div className="deck-takeaway">
        Evidence gates sequence the work. No delivery date, budget, business
        impact or launch approval is claimed by this study.
      </div>
    </>
  );
}
export function DeckCanvas({ index = 0, preview = false }) {
  const slide = deck[index],
    dark = (index === 0 && config.kind !== "payments") || index === 8;
  return (
    <article
      className={`deck-canvas deck-${config.kind} ${dark ? "deck-dark" : ""} ${index === 0 ? "deck-cover-frame" : ""} ${preview ? "deck-preview" : ""}`}
      data-slide={index + 1}
    >
      <div className="deck-inner-header">
        <span>{slide.group.toUpperCase()} / PERSONAL PRODUCT STUDY</span>
        <span>{config.shortName}</span>
      </div>
      {index !== 0 && <h2 className="deck-title">{slide.title}</h2>}
      {index === 0 && config.kind === "payments" && (
        <h2 className="deck-title">
          Diagnose the pattern. Protect the customer.
        </h2>
      )}
      <div className="deck-slide-body">
        {index === 0 ? (
          <Cover />
        ) : index === 1 ? (
          <Baseline />
        ) : index === 2 ? (
          <Priorities />
        ) : index === 3 ? (
          <Economics />
        ) : index === 4 ? (
          <WorkflowSlide />
        ) : index === 5 ? (
          <AgentSlide />
        ) : index === 6 ? (
          <Guardrails />
        ) : index === 7 ? (
          <Roadmap />
        ) : (
          <div className="deck-close">
            <span className="deck-pill">NEXT DECISION</span>
            <h2>{config.decision}</h2>
            <p>
              Guilherme Camaratta
              <br />
              Independent product strategy, frontend, backend and AI
              orchestration.
            </p>
            <div className="cover-outcomes">
              <span>
                <Check />
                Synthetic data
              </span>
              <span>
                <Check />
                Explicit assumptions
              </span>
              <span>
                <Check />
                Read-only AI
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="deck-inner-footer">
        <span>
          Guilherme Camaratta · Independent personal study · Synthetic data
        </span>
        <span>
          {String(index + 1).padStart(2, "0")} / {deck.length}
        </span>
      </div>
    </article>
  );
}
export default function Presentation() {
  const [index, setIndex] = useState(0),
    [notes, setNotes] = useState(false),
    [drawer, setDrawer] = useState("");
  const stage = useRef(null);
  const go = (d) =>
    setIndex((i) => Math.max(0, Math.min(deck.length - 1, i + d)));
  useEffect(() => {
    function key(e) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        drawer ||
        e.target.closest("input,textarea,select,[contenteditable=true]")
      )
        return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
      if (e.key === "Escape") {
        setNotes(false);
        setDrawer("");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [drawer]);
  return (
    <section className={`presentation-page original-${config.kind}`}>
      {config.kind === "partners" && (
        <div className="presentation-topline">
          <div>
            <span>{deck[index].group.toUpperCase()}</span>
            <h1>{deck[index].title}</h1>
            <p>{deck[index].message}</p>
          </div>
          <button onClick={() => setDrawer("index")}>
            <List size={15} />
            Slide index
          </button>
        </div>
      )}
      <div className={`presentation-stage-row ${notes ? "with-notes" : ""}`}>
        <div className="presentation-stage" ref={stage}>
          <DeckCanvas index={index} />
        </div>
        {notes && (
          <aside className="presentation-notes">
            <button aria-label="Close notes" onClick={() => setNotes(false)}>
              <X size={17} />
            </button>
            <small>SPEAKER NOTES</small>
            <h2>{deck[index].title}</h2>
            <p>{deck[index].message}</p>
            <p>
              {index === 0
                ? config.problem
                : index === 3
                  ? config.assumptions.join(" ")
                  : config.guardrails.join(" ")}
            </p>
            <span>Synthetic observations and assumptions only.</span>
          </aside>
        )}
      </div>
      <div className="presentation-controls">
        <div>
          <button
            aria-label="Previous slide"
            disabled={index === 0}
            onClick={() => go(-1)}
          >
            <ArrowLeft size={16} />
            Previous
          </button>
          <button
            aria-label="Next slide"
            disabled={index === deck.length - 1}
            onClick={() => go(1)}
          >
            Next
            <ArrowRight size={16} />
          </button>
        </div>
        <div className="deck-progress">
          <i style={{ width: `${((index + 1) / deck.length) * 100}%` }} />
          <span>
            {String(index + 1).padStart(2, "0")} / {deck.length} ·{" "}
            {deck[index].group}
          </span>
        </div>
        <div>
          <button onClick={() => setNotes(!notes)}>
            <BookOpen size={15} />
            Notes
          </button>
          <button onClick={() => setDrawer("sources")}>
            <Info size={15} />
            Sources
          </button>
          <button onClick={() => setDrawer("index")}>
            <List size={15} />
            Index
          </button>
          <button onClick={() => stage.current.requestFullscreen()}>
            <Maximize2 size={15} />
            Fullscreen
          </button>
        </div>
      </div>
      <p className="presentation-hint">
        Use ← → or the controls to navigate. All data is synthetic; no real
        organization is represented.
      </p>
      {drawer && (
        <div className="presentation-backdrop" onClick={() => setDrawer("")}>
          <aside
            className="presentation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={
              drawer === "index" ? "Slide index" : "Sources and methodology"
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button aria-label="Close panel" onClick={() => setDrawer("")}>
              <X size={20} />
            </button>
            <h2>
              {drawer === "index"
                ? "Main presentation"
                : "Evidence and methodology"}
            </h2>
            {drawer === "index" ? (
              deck.map((s) => (
                <button
                  key={s.number}
                  onClick={() => {
                    setIndex(s.number - 1);
                    setDrawer("");
                  }}
                >
                  <span>{String(s.number).padStart(2, "0")}</span>
                  {s.title}
                </button>
              ))
            ) : (
              <>
                <p>
                  Every business observation is computed from generated fixtures
                  in src/data.js. Models and assumptions are defined in
                  src/domain.js.
                </p>
                <p>{config.guardrails.join(" ")}</p>
                <a
                  href={config.repo + "/blob/main/docs/METHODOLOGY.md"}
                  target="_blank"
                  rel="noreferrer"
                >
                  Read the methodology
                </a>
              </>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
