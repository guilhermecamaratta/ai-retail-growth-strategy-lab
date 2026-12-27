import { publicDemo, publicDemoAnswer } from "./public-demo.js";
import Presentation, { DeckCanvas, deck } from "./Presentation.jsx";
import ReferralPrototype from "./ReferralPrototype.jsx";
import "./referral.css";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  BarChart3,
  FlaskConical,
  GitBranch,
  Bot,
  BookOpen,
  ChevronRight,
  Download,
  Check,
  ShieldCheck,
  Layers,
  Send,
  Search,
  RotateCcw,
  Activity,
  Users,
  Command,
} from "lucide-react";
import config from "./config.json";
import { dataset } from "./data.js";
import {
  snapshot,
  scenario,
  partnerHealth,
  routePartner,
  percent,
  money,
  count,
  summarizePayments,
} from "./domain.js";
import "./styles.css";
import "./presentation.css";
const tabs = [
  ["overview", "Overview", BarChart3],
  ["lab", "Decision lab", FlaskConical],
  ["workflow", "Product workflow", GitBranch],
  ["agent", "AI analyst", Bot],
  ["notes", "Study guide", BookOpen],
];
function Badge({ children, tone = "" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
function Panel({ title, subtitle, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
function Metric({ label, value, detail, highlight }) {
  return (
    <div className={`metric ${highlight ? "highlight" : ""}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </div>
  );
}
function download(value, name) {
  const blob = new Blob([JSON.stringify(value, null, 2)], {
      type: "application/json",
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Bars({ rows, label, value, format = percent }) {
  const max = Math.max(...rows.map((r) => r[value]), 0.01);
  return (
    <div className="bars">
      {rows.map((r, i) => (
        <div className="bar-row" key={r[label]}>
          <span>{r[label]}</span>
          <div className="track">
            <div
              className={i === 0 ? "accent-fill" : ""}
              style={{ width: `${(r[value] / max) * 100}%` }}
            />
          </div>
          <b>{format(r[value])}</b>
        </div>
      ))}
    </div>
  );
}
function Trend({ values, label }) {
  const max = Math.max(...values),
    min = Math.min(...values) - 0.03;
  const points = values
    .map(
      (v, i) => `${35 + i * 110},${155 - ((v - min) / (max - min || 1)) * 110}`,
    )
    .join(" ");
  return (
    <svg className="trend" viewBox="0 0 640 195" role="img" aria-label={label}>
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity=".2" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[40, 90, 140].map((y) => (
        <line key={y} x1="25" x2="610" y1={y} y2={y} stroke="var(--border)" />
      ))}
      <polygon points={`35,165 ${points} 585,165`} fill="url(#area)" />
      <polyline
        points={points}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {values.map((v, i) => (
        <g key={i}>
          <circle
            cx={35 + i * 110}
            cy={155 - ((v - min) / (max - min || 1)) * 110}
            r="4"
            fill="var(--accent)"
          />
          <text x={35 + i * 110} y="188" textAnchor="middle">
            Month {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
function GrowthOverview({ s }) {
  return (
    <>
      <div className="metrics">
        <Metric
          label="Synthetic buyers"
          value={count(s.buyers)}
          detail="Single acquisition origin per buyer"
        />
        <Metric
          label="Blended acquisition cost"
          value={money(s.blendedCAC)}
          detail="Simulated spend / simulated buyers"
        />
        <Metric
          label="Visit-to-buyer conversion"
          value={percent(s.conversionRate)}
          detail="Illustrative six-channel baseline"
        />
        <Metric
          label="Next decision"
          value="Prove the lift"
          detail="Randomized holdout before scale"
          highlight
        />
      </div>
      <div className="two-columns">
        <Panel
          title="Channel portfolio"
          subtitle="Acquisition mix across six fictional channels"
        >
          <Bars
            rows={s.channels.slice().sort((a, b) => b.buyers - a.buyers)}
            label="name"
            value="buyers"
            format={count}
          />
          <div className="callout">
            <Activity size={15} />
            <span>
              Protect baseline volume while testing a more diverse acquisition
              mix.
            </span>
          </div>
        </Panel>
        <Panel
          title="Decision brief"
          subtitle="The product problem, translated into a testable strategy"
        >
          <div className="decision-banner">
            <span>RECOMMENDED NEXT STEP</span>
            <h3>A bounded referral pilot.</h3>
            <p>
              Validate incremental demand before paying to amplify attributed
              conversions.
            </p>
          </div>
          <ul className="check-list">
            <li>
              <Check />
              Use one acquisition origin per buyer
            </li>
            <li>
              <Check />
              Measure contribution after reward costs
            </li>
            <li>
              <Check />
              Keep a customer-level holdout
            </li>
            <li>
              <Check />
              Stop if fraud or margin guardrails fail
            </li>
          </ul>
          <Badge>Hypothesis, not a measured result</Badge>
        </Panel>
      </div>
      <Panel
        title="Opportunity prioritization"
        subtitle="Illustrative RICE = reach × impact × confidence / effort; effort is team-sprints"
      >
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Initiative</th>
                <th>Reach / 90 days</th>
                <th>Impact</th>
                <th>Confidence</th>
                <th>Effort</th>
                <th>RICE</th>
              </tr>
            </thead>
            <tbody>
              {s.channels.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span className="entity-dot" />
                    {r.name}
                  </td>
                  <td>{count(r.reach)}</td>
                  <td>{r.impact.toFixed(1)}</td>
                  <td>{percent(r.confidence)}</td>
                  <td>{r.effort} sprints</td>
                  <td>
                    <strong>{count(r.rice)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
function PaymentOverview({ s, merchant, setMerchant, channel, setChannel }) {
  return (
    <>
      <div className="filters">
        <label>
          Merchant
          <select
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
          >
            <option value="All">All merchants</option>
            {[...new Set(dataset.map((r) => r.merchant))].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Channel
          <select value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option>All</option>
            <option>Online</option>
            <option>In person</option>
          </select>
        </label>
        <span className="filter-note">
          Synthetic aggregate cells · filters update all figures below
        </span>
      </div>
      <div className="metrics">
        <Metric
          label="Authorization attempts"
          value={count(s.attempts)}
          detail="Six synthetic monthly periods"
        />
        <Metric
          label="Approval rate"
          value={s.approvalRate === null ? "n/a" : percent(s.approvalRate)}
          detail="Approved attempts / total attempts"
          highlight
        />
        <Metric
          label="Declined attempts"
          value={count(s.declined)}
          detail="Includes card status, limit and risk"
        />
        <Metric
          label="Approval by value"
          value={
            s.amountApprovalRate === null
              ? "n/a"
              : percent(s.amountApprovalRate)
          }
          detail="Amount weighted; not transaction weighted"
        />
      </div>
      <div className="two-columns">
        <Panel
          title="Approval over time"
          subtitle="Each point is a ratio of totals, not an average of merchant rates"
        >
          <Trend
            values={s.months.map((m) => m.approvalRate ?? 0)}
            label="Synthetic monthly approval rates"
          />
          <div className="chart-legend">
            <i />
            Observed in synthetic fixtures{" "}
            <span>Root cause remains a hypothesis</span>
          </div>
        </Panel>
        <Panel
          title="Decline composition"
          subtitle="Attempt counts, not unique customers"
        >
          <Bars
            rows={[
              { label: "Card status", value: s.cardStatus },
              { label: "Limit", value: s.limit },
              { label: "Risk policy", value: s.risk },
            ]}
            label="label"
            value="value"
            format={count}
          />
          <div className="callout">
            <ShieldCheck size={16} />
            <span>
              Recovery opportunities never override fraud and account-safety
              policies.
            </span>
          </div>
        </Panel>
      </div>
      <Panel
        title="Merchant diagnostics"
        subtitle="Use segmentation to investigate the pattern; do not infer causality from the table"
      >
        <table>
          <thead>
            <tr>
              <th>Merchant</th>
              <th>Attempts</th>
              <th>Approved</th>
              <th>Approval rate</th>
              <th>Next action</th>
            </tr>
          </thead>
          <tbody>
            {s.merchants.map((m) => (
              <tr key={m.name}>
                <td>
                  <span className="entity-dot" />
                  {m.name}
                </td>
                <td>{count(m.attempts)}</td>
                <td>{count(m.approved)}</td>
                <td>
                  <Badge tone={m.approvalRate < 0.8 ? "warning" : ""}>
                    {percent(m.approvalRate)}
                  </Badge>
                </td>
                <td>
                  {m.approvalRate < 0.8
                    ? "Investigate status mix"
                    : "Monitor baseline"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
function PartnerOverview({ s }) {
  return (
    <>
      <div className="metrics">
        <Metric
          label="Fictional partners"
          value={s.partners}
          detail="Independent, network and regional"
        />
        <Metric
          label="Synthetic support cases"
          value={s.cases}
          detail="Backlog snapshot; not an arrival rate"
        />
        <Metric
          label="Evidence gaps"
          value={s.evidenceGaps}
          detail="Missing history or stale records"
        />
        <Metric
          label="Financial exception"
          value={s.financialExceptions}
          detail="Human review overrides scoring"
          highlight
        />
      </div>
      <div className="two-columns">
        <Panel
          title="Resolution, with the right guardrails"
          subtitle="A partner-centric workflow with clear operating boundaries"
        >
          <div className="decision-banner">
            <span>PRODUCT STRATEGY</span>
            <h3>
              Clarify first.
              <br />
              Verify the outcome.
            </h3>
            <p>
              Help an operator resolve contract questions without giving an AI
              model authority to change commercial terms.
            </p>
          </div>
          <div className="mini-steps">
            <span>Verified context</span>
            <ChevronRight />
            <span>Assisted review</span>
            <ChevronRight />
            <span>Outcome evidence</span>
          </div>
        </Panel>
        <Panel
          title="Routing priorities"
          subtitle="Decision rules have authority; the AI analyst only explains"
        >
          <div className="rule-list">
            <div>
              <b>01</b>
              <p>Authorization before account context</p>
              <Badge>Required</Badge>
            </div>
            <div>
              <b>02</b>
              <p>Financial exceptions to a named owner</p>
              <Badge tone="warning">Overrides score</Badge>
            </div>
            <div>
              <b>03</b>
              <p>Human help always remains available</p>
              <Badge>Preserved</Badge>
            </div>
            <div>
              <b>04</b>
              <p>Small samples withhold the score</p>
              <Badge>Evidence gate</Badge>
            </div>
          </div>
        </Panel>
      </div>
      <Panel
        title="Partner operations workspace"
        subtitle="Health is an illustrative diagnostic, not an eligibility or payout decision"
      >
        <table>
          <thead>
            <tr>
              <th>Partner</th>
              <th>Segment</th>
              <th>Mature cases</th>
              <th>Health evidence</th>
              <th>Suggested next step</th>
            </tr>
          </thead>
          <tbody>
            {s.profiles.slice(0, 8).map((p) => (
              <tr key={p.id}>
                <td>
                  <span className="entity-dot" />
                  {p.name}
                </td>
                <td>{p.segment}</td>
                <td>{p.matureCases}</td>
                <td>
                  <Badge tone={p.health.score === null ? "warning" : ""}>
                    {p.health.score === null
                      ? p.health.label
                      : `${p.health.score} / 100 · ${p.health.label}`}
                  </Badge>
                </td>
                <td>{p.routing.route}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
function DecisionLab({ kind }) {
  const [adoption, setAdoption] = useState(35),
    [effect, setEffect] = useState(25),
    p = scenario({ adoption, effect });
  const growth = kind === "growth",
    payments = kind === "payments";
  return (
    <>
      <div className="section-intro">
        <Badge>Interactive assumption model</Badge>
        <h2>
          Change the inputs.
          <br />
          See the trade-offs.
        </h2>
        <p>
          {growth
            ? "Separate attributed buyers from the incremental buyers who would not have arrived without the intervention."
            : payments
              ? "Model prevention within existing attempts. A retry policy would require a separate denominator model."
              : "Distinguish assisted cases, verified completions and operating savings before discussing scale."}
        </p>
      </div>
      <div className="lab-grid">
        <Panel
          title="Scenario controls"
          subtitle="These inputs are assumptions, not measurements"
        >
          <label className="range-label">
            {growth
              ? "Pilot participation"
              : payments
                ? "Eligible decline coverage"
                : "Eligible case coverage"}
            <strong>{adoption}%</strong>
            <input
              type="range"
              min="0"
              max="100"
              value={adoption}
              aria-label="Adoption percentage"
              onChange={(e) => setAdoption(Number(e.target.value))}
            />
          </label>
          <label className="range-label">
            {growth
              ? "Causal incrementality"
              : payments
                ? "Prevention effectiveness"
                : "Verified completion rate"}
            <strong>{effect}%</strong>
            <input
              type="range"
              min="0"
              max="100"
              value={effect}
              aria-label="Effect percentage"
              onChange={(e) => setEffect(Number(e.target.value))}
            />
          </label>
          <div className="assumptions">
            <h3>Fixed study assumptions</h3>
            {growth ? (
              <p>
                6,000 eligible people · 18% purchase rate · $9 reward per
                attributed buyer · $62 contribution per incremental buyer ·
                $1,600 fixed pilot cost.
              </p>
            ) : payments ? (
              <p>
                Coverage applies only to synthetic card-status declines. No
                added attempts, no change to risk-policy rules. Cost: $2,200
                plus $0.12 per modeled recovered approval.
              </p>
            ) : (
              <p>
                850 monthly cases · 46% eligible · 18 minutes saved per verified
                completion · $32 hourly cost · $2,600 monthly program cost.
              </p>
            )}
          </div>
          <button
            className="secondary"
            onClick={() => {
              setAdoption(35);
              setEffect(25);
            }}
          >
            <RotateCcw size={15} />
            Reset assumptions
          </button>
        </Panel>
        <div>
          <div className="metrics lab-metrics">
            {growth ? (
              <>
                <Metric
                  label="Attributed buyers"
                  value={count(p.attributed)}
                  detail="Participation × assumed conversion"
                />
                <Metric
                  label="Incremental buyers"
                  value={count(p.incremental)}
                  detail="Attributed × causal incrementality"
                  highlight
                />
                <Metric
                  label="Net contribution"
                  value={money(p.net)}
                  detail="Incremental contribution less full cost"
                />
                <Metric
                  label="Scenario ROI"
                  value={percent(p.roi)}
                  detail="Net contribution / modeled cost"
                />
              </>
            ) : payments ? (
              <>
                <Metric
                  label="Additional approvals"
                  value={count(p.additionalApprovals)}
                  detail="Illustrative, not observed"
                  highlight
                />
                <Metric
                  label="Modeled approval rate"
                  value={percent(p.newApprovalRate)}
                  detail="Same attempt denominator"
                />
                <Metric
                  label="Remaining declines"
                  value={count(p.remainingDeclines)}
                  detail="No double-counted recovery"
                />
                <Metric
                  label="Intervention cost"
                  value={money(p.cost)}
                  detail="Illustrative cost assumptions"
                />
              </>
            ) : (
              <>
                <Metric
                  label="Assisted cases"
                  value={count(p.assisted)}
                  detail="Eligible cases × assumed coverage"
                />
                <Metric
                  label="Verified completions"
                  value={count(p.verified)}
                  detail="Assistance alone is not resolution"
                  highlight
                />
                <Metric
                  label="Hours saved"
                  value={(p.minutesSaved / 60).toFixed(1)}
                  detail="Verified completions × time saved"
                />
                <Metric
                  label="Net monthly value"
                  value={money(p.net)}
                  detail="Operating savings less program cost"
                />
              </>
            )}
          </div>
          <Panel
            title="Decision gate"
            subtitle="What evidence would change the recommendation?"
          >
            <div className="gate-grid">
              <div>
                <Check />
                <h3>Prove the mechanism</h3>
                <p>
                  {growth
                    ? "Randomize eligible customers and estimate incremental contribution."
                    : payments
                      ? "Validate the diagnosis with response codes and a controlled prevention test."
                      : "Verify authoritative completion and first affected financial outcomes."}
                </p>
              </div>
              <div>
                <ShieldCheck />
                <h3>Protect the downside</h3>
                <p>
                  {growth
                    ? "Reward abuse, negative margin and channel cannibalization stop the pilot."
                    : payments
                      ? "False declines do not justify weakening risk controls or retrying every decline."
                      : "Financial correctness, consent and access to a human remain hard stops."}
                </p>
              </div>
            </div>
          </Panel>
          <button
            className="text-button"
            onClick={() =>
              download(
                {
                  ...p,
                  provenance: "synthetic",
                  status: "illustrative assumptions",
                },
                "scenario.json",
              )
            }
          >
            <Download size={15} /> Export this scenario
          </button>
        </div>
      </div>
    </>
  );
}
function Workflow({ kind }) {
  if (kind === "growth") return <ReferralPrototype />;
  const [stage, setStage] = useState(0),
    [partner, setPartner] = useState("PT-004"),
    [human, setHuman] = useState(false),
    [verified, setVerified] = useState(false),
    [windowClosed, setWindowClosed] = useState(false);
  const row = dataset.find((p) => p.id === partner) || dataset[0];
  const route = kind === "partners" ? routePartner(row, human) : null;
  const stages =
    kind === "growth"
      ? [
          "Invitation draft",
          "Invitation preview",
          "Qualified purchase simulated",
          "Safety window completed",
          "Reward approved in demo",
        ]
      : [
          "Signal detected",
          "Owner assigned",
          "Investigation documented",
          "Action reviewed",
          "Outcome monitored",
        ];
  return (
    <>
      <div className="section-intro">
        <Badge>Working prototype · local state only</Badge>
        <h2>
          {kind === "growth"
            ? "A referral loop with checks built in."
            : kind === "payments"
              ? "From signal to accountable action."
              : "The right support path, with an owner."}
        </h2>
        <p>
          No messages are sent, accounts changed, rewards issued, payments
          authorized or contracts executed.
        </p>
      </div>
      <div className="lab-grid">
        {kind === "partners" ? (
          <Panel
            title="Partner request"
            subtitle="Choose a fictional profile and explore the routing rules"
          >
            <label>
              Fictional partner
              <select
                value={partner}
                onChange={(e) => {
                  setPartner(e.target.value);
                  setVerified(false);
                  setWindowClosed(false);
                }}
              >
                {dataset.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ·{" "}
                    {p.financialRisk
                      ? "Financial exception"
                      : p.stale
                        ? "Stale evidence"
                        : p.matureCases < 10
                          ? "Limited history"
                          : "Routine clarification"}
                  </option>
                ))}
              </select>
            </label>
            <div className="ticket">
              <span>CONTRACT QUESTION · SYNTHETIC</span>
              <h3>Help me understand the current service terms.</h3>
              <p>
                {row.financialRisk
                  ? "The current settlement record appears inconsistent with the contract. A specialist must verify the evidence."
                  : "The partner wants a clear explanation of the existing terms. No commercial change is requested."}
              </p>
            </div>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={human}
                onChange={(e) => setHuman(e.target.checked)}
              />
              Partner requests human support
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
              />
              Authoritative evidence verified
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={windowClosed}
                onChange={(e) => setWindowClosed(e.target.checked)}
              />
              Outcome monitoring window closed
            </label>
          </Panel>
        ) : (
          <Panel
            title={
              kind === "growth"
                ? "Customer journey simulation"
                : "Monitoring workflow"
            }
            subtitle="Advance the state machine one controlled step at a time"
          >
            <div className="timeline">
              {stages.map((title, i) => (
                <div key={title} className={i <= stage ? "done" : ""}>
                  <span>{i < stage ? <Check size={14} /> : i + 1}</span>
                  <p>{title}</p>
                  {i === stage && <Badge>Current</Badge>}
                </div>
              ))}
            </div>
            <button
              className="primary"
              disabled={stage === 4}
              onClick={() => setStage(stage + 1)}
            >
              {stage === 4 ? "Demo complete" : "Advance demo step"}
              <ArrowRight size={16} />
            </button>
            <button className="secondary" onClick={() => setStage(0)}>
              <RotateCcw size={14} />
              Restart workflow
            </button>
          </Panel>
        )}
        <Panel
          title={
            kind === "partners"
              ? "Decision and evidence"
              : "Live workflow state"
          }
          subtitle="Visible operating rules keep the prototype accountable"
        >
          <div className="decision-banner">
            <span>
              {kind === "partners" ? route.rule : "SIMULATED WORKFLOW"}
            </span>
            <h3>{kind === "partners" ? route.route : stages[stage]}</h3>
            <p>
              {kind === "partners"
                ? route.reason
                : kind === "growth"
                  ? "The reward is not approved until the simulated purchase and safety window are complete. The invited buyer can then start a new invitation cycle."
                  : "A detected metric change is a signal to investigate. It is not proof of a root cause or authority to change a risk policy."}
            </p>
          </div>
          <div className="rule-list">
            <div>
              <b>
                <Users size={17} />
              </b>
              <p>Accountable owner</p>
              <Badge>
                {kind === "partners"
                  ? route.owner
                  : kind === "growth"
                    ? "Growth operations"
                    : "Product operations"}
              </Badge>
            </div>
            <div>
              <b>
                <ShieldCheck size={17} />
              </b>
              <p>Execution authority</p>
              <Badge>Human approval</Badge>
            </div>
            <div>
              <b>
                <Activity size={17} />
              </b>
              <p>Outcome status</p>
              <Badge tone="warning">
                {kind === "partners"
                  ? verified && windowClosed && !row.financialRisk
                    ? "Demo evidence complete"
                    : "Pending verification"
                  : stage === 4
                    ? "Monitoring in demo"
                    : "Not verified"}
              </Badge>
            </div>
          </div>
          <p className="fine-print">
            {kind === "partners"
              ? "Even complete demo evidence does not execute a contract change. Financial exceptions require specialist review; a checkbox never clears them."
              : "All state changes are in-memory demonstrations. Reloading resets the workflow."}
          </p>
        </Panel>
      </div>
    </>
  );
}
function Agent({ live }) {
  const [question, setQuestion] = useState(""),
    [answer, setAnswer] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const prompts = config.prompts;
  async function ask(text) {
    setQuestion(text);
    setBusy(true);
    setError("");
    try {
      if (publicDemo) {
        setAnswer(publicDemoAnswer(text));
      } else {
        const res = await fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text }),
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setAnswer(body);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="agent-layout">
      <div>
        <div className="section-intro">
          <Badge>
            <Bot size={13} />
            Bounded product analyst
          </Badge>
          <h2>
            A clearer decision.
            <br />
            Grounded in evidence.
          </h2>
          <p>
            Ask about the synthetic dataset or calculate a scenario. The agent
            can read and calculate; it cannot execute business actions.
          </p>
        </div>
        <div className="prompt-list">
          {prompts.map((p) => (
            <button key={p} disabled={busy} onClick={() => ask(p)}>
              {p}
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
        <div className="agent-boundary">
          <ShieldCheck size={20} />
          <div>
            <h3>Read-only by design</h3>
            <p>
              Two allowlisted tools. No web access, arbitrary code, file access,
              contract changes, payment operations or outbound messages.
            </p>
            <p>
              Queries use the full synthetic study dataset, independently of
              dashboard filters.
            </p>
          </div>
        </div>
      </div>
      <Panel
        title="Study analyst"
        subtitle={
          live
            ? "AI mode enabled with your server-side credentials"
            : "Guided demo mode · no AI model is called"
        }
        className="chat-panel"
      >
        <div className="chat-mode">
          <span className={live ? "live-dot" : "demo-dot"} />
          {live
            ? "OpenAI API · tool-assisted analysis"
            : "Deterministic guided analysis"}
          <Badge>Human judgment required</Badge>
        </div>
        <div className="conversation">
          {!answer ? (
            <div className="empty-agent">
              <div>
                <Bot size={32} />
              </div>
              <h3>What would you like to investigate?</h3>
              <p>
                Start with a suggested question to see the metrics, assumptions
                and decision guardrails.
              </p>
            </div>
          ) : (
            <>
              <div className="user-message">{question}</div>
              <div className="assistant-message">
                <div className="message-author">
                  <Bot size={17} />
                  {answer.mode === "live"
                    ? "AI analyst"
                    : "Guided study companion"}
                </div>
                <p>{answer.answer}</p>
                <small>{answer.label}</small>
              </div>
              <details className="evidence" open>
                <summary>
                  Evidence used · {answer.tools.length} tool results
                </summary>
                {answer.tools.map((t, i) => (
                  <div key={i}>
                    <code>{t.name}</code>
                    <pre>{JSON.stringify(t.result, null, 2)}</pre>
                  </div>
                ))}
              </details>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <label className="sr-only" htmlFor="question">
            Study question
          </label>
          <input
            id="question"
            value={question}
            maxLength={1200}
            placeholder="Ask a question about this study…"
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button
            aria-label="Send study question"
            disabled={busy || question.trim().length < 4}
          >
            {busy ? "…" : <Send size={18} />}
          </button>
        </form>
        <p className="chat-footer">
          {live
            ? "AI output can be wrong. Verify tool results and assumptions."
            : "The public demo runs without credentials or model calls. Live AI is available only in a separately configured local backend."}
        </p>
      </Panel>
    </div>
  );
}
function Notes() {
  return (
    <>
      <div className="section-intro">
        <Badge>Personal product case study</Badge>
        <h2>Built to make the thinking testable.</h2>
        <p>
          Independent full-stack study by Guilherme Camaratta. Fictional
          scenarios, generated data and no association with a real organization.
        </p>
      </div>
      <div className="two-columns">
        <Panel title="What was built">
          <ul className="check-list">
            {config.features.map((f) => (
              <li key={f}>
                <Check />
                {f}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="What the evidence can support">
          <div className="rule-list">
            <div>
              <Badge>Synthetic observation</Badge>
              <p>A calculation reproducible from the generated fixtures.</p>
            </div>
            <div>
              <Badge>Assumption</Badge>
              <p>A value you can change in the decision lab.</p>
            </div>
            <div>
              <Badge>Hypothesis</Badge>
              <p>
                An explanation that requires discovery or controlled testing.
              </p>
            </div>
            <div>
              <Badge>Recommendation</Badge>
              <p>A bounded next step, subject to evidence and review.</p>
            </div>
          </div>
        </Panel>
        <Panel title="A deliberate scope">
          <p className="body-copy">
            This is a standalone educational prototype. There are no real users,
            customer records, company assets, business integrations or observed
            commercial outcomes. The AI agent receives only synthetic study
            context and the question you type.
          </p>
          <a
            className="primary inline"
            href={config.repo + "/blob/main/docs/presentation.pdf"}
            target="_blank"
            rel="noreferrer"
          >
            <Download size={16} />
            View the presentation PDF
          </a>
        </Panel>
        <Panel title="Explore the implementation">
          <p className="body-copy">
            Frontend, backend, deterministic calculations, bounded AI tools,
            synthetic fixtures, tests and presentation are documented in the
            repository.
          </p>
          <a
            className="secondary inline"
            href={config.repo}
            target="_blank"
            rel="noreferrer"
          >
            Open source repository
            <ArrowUpRight size={16} />
          </a>
        </Panel>
      </div>
    </>
  );
}
const modeItems = [
  ["present", "Present", BarChart3],
  ["explore", "Explore", BookOpen],
  ["lab", "Decision lab", FlaskConical],
  [
    "workflow",
    config.kind === "payments" ? "Monitoring" : "Feature prototype",
    GitBranch,
  ],
  ["agent", "AI analyst", Bot],
  ["notes", "Appendix", Layers],
];
function App() {
  const [mode, setMode] = useState(() =>
    modeItems.some((m) => m[0] === location.hash.slice(1))
      ? location.hash.slice(1)
      : "present",
  );
  const [live, setLive] = useState(false),
    [merchant, setMerchant] = useState("All"),
    [channel, setChannel] = useState("All");
  useEffect(() => {
    if (publicDemo) return;
    fetch("/api/status")
      .then((r) => r.json())
      .then((s) => setLive(s.live))
      .catch(() => {});
  }, []);
  function navigate(value) {
    setMode(value);
    history.replaceState(null, "", "#" + value);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const rows =
    config.kind === "payments"
      ? dataset.filter(
          (r) =>
            (merchant === "All" || r.merchant === merchant) &&
            (channel === "All" || r.channel === channel),
        )
      : dataset;
  const s = snapshot(config.kind, rows);
  return (
    <div className={`study-app ${config.kind}`}>
      <header className="original-header">
        <a
          className="original-brand"
          href="#present"
          onClick={(e) => {
            e.preventDefault();
            navigate("present");
          }}
        >
          <strong>{config.shortName}</strong>
          <small>PERSONAL PRODUCT STUDY</small>
        </a>
        <nav className="original-mode-nav" aria-label="Study navigation">
          {modeItems.map(([id, label, Icon]) => (
            <button
              key={id}
              className={mode === id ? "active" : ""}
              onClick={() => navigate(id)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>
        <a
          href={config.repo + "/blob/main/docs/presentation.pdf"}
          target="_blank"
          rel="noreferrer"
        >
          <Download size={15} />
          Presentation PDF
        </a>
      </header>
      {mode === "present" ? (
        <Presentation />
      ) : (
        <main className="study-content">
          <div className="content-heading">
            <span>{config.kicker}</span>
            <h1>
              {mode === "explore"
                ? "Explore the argument"
                : modeItems.find((m) => m[0] === mode)[1]}
            </h1>
            <p>{config.subheading}</p>
          </div>
          <div className="study-notice">
            <FlaskConical size={14} />
            <strong>Personal educational study</strong>
            <span>
              All data is synthetic. No affiliation or real business outcome is
              implied.
            </span>
          </div>
          {mode === "explore" ? (
            <>
              {config.kind === "growth" ? (
                <GrowthOverview s={s} />
              ) : config.kind === "payments" ? (
                <PaymentOverview
                  s={s}
                  merchant={merchant}
                  setMerchant={setMerchant}
                  channel={channel}
                  setChannel={setChannel}
                />
              ) : (
                <PartnerOverview s={s} />
              )}
              <div className="explore-slide-grid">
                {deck.map((slide, i) => (
                  <article key={slide.number} className="explore-slide-card">
                    <div className="explore-slide-art">
                      <DeckCanvas index={i} preview />
                    </div>
                    <div className="explore-slide-copy">
                      <span>
                        {String(slide.number).padStart(2, "0")} / {slide.group}
                      </span>
                      <h2>{slide.title}</h2>
                      <p>{slide.message}</p>
                      <button onClick={() => navigate("present")}>
                        Open presentation
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : mode === "lab" ? (
            <DecisionLab kind={config.kind} />
          ) : mode === "workflow" ? (
            <Workflow kind={config.kind} />
          ) : mode === "agent" ? (
            <Agent live={live} />
          ) : (
            <Notes />
          )}
        </main>
      )}
      {mode !== "present" && (
        <footer className="study-foot">
          <span>
            Guilherme Camaratta · Independent product strategy, frontend and
            backend
          </span>
          <span>Personal study · Synthetic data · No affiliation</span>
        </footer>
      )}
    </div>
  );
}
const applicationRoot =
  import.meta.hot?.data.root ?? createRoot(document.getElementById("root"));
if (import.meta.hot)
  import.meta.hot.dispose((data) => {
    data.root = applicationRoot;
  });
applicationRoot.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
