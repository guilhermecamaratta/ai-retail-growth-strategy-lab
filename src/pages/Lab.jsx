import React, { useMemo, useState } from "react";
import { Download, RotateCcw, TriangleAlert } from "lucide-react";
import { Range, Tabs, downloadJson } from "../ui/stage.jsx";
import { RoiCurve } from "../ui/charts.jsx";
import {
  CONCENTRATION_LIMIT,
  HURDLE,
  OWNED_TARGET,
  count,
  diversification,
  funnelDefaults,
  mixScenario,
  money,
  percent,
  pilotDefaults,
  pilotEconomics,
  referralFunnel,
  requiredLift,
  signed,
} from "../lib/model.js";

const tabs = [
  ["mix", "Objective 1: acquisition mix"],
  ["diversify", "Objective 2: diversification"],
  ["funnel", "Referral funnel"],
  ["economics", "Pilot economics"],
];
const initial = {
  mode: "pilot",
  ownedLift: 0,
  paidChange: 0,
  lifts: {},
  funnel: funnelDefaults,
  pilot: pilotDefaults,
};

function Brief({ title, text, facts }) {
  return (
    <section className="lab-brief">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <dl>
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
const Result = ({ label, value, detail, tone = "" }) => (
  <div className={`result ${tone && `result--${tone}`}`}>
    <span>{label}</span>
    <strong>{value}</strong>
    <small>{detail}</small>
  </div>
);

function MixTab({ state, set }) {
  const r = mixScenario(state);
  const max = 200;
  const modes = [
    ["pilot", "Pilot: paid stays fixed"],
    ["scale", "Scale: total stays fixed"],
    ["free", "Free scenario"],
  ];
  return (
    <>
      <Brief
        title={`Raise the owned share to ${percent(OWNED_TARGET)} in 12 months`}
        text="During the pilot, paid volume stays fixed so the new effect can be isolated. At scale, the mix can shift while total volume is protected."
        facts={[
          ["Today", `${percent(mixScenario().ownedShare)} owned`],
          ["Target", `${percent(OWNED_TARGET)} owned`],
          ["Guardrail", "Total volume holds"],
        ]}
      />
      <div className="lab-grid">
        <section className="lab-controls">
          <div className="choice" role="group" aria-label="Scenario type">
            {modes.map(([id, label]) => (
              <button
                type="button"
                key={id}
                aria-pressed={state.mode === id}
                onClick={() => set({ mode: id })}
              >
                {label}
              </button>
            ))}
          </div>
          <Range
            label="Increase in owned acquisition"
            value={state.ownedLift}
            max={60}
            display={`${state.ownedLift} pts`}
            onChange={(ownedLift) => set({ ownedLift })}
            help="Index points. The first period equals 100."
          />
          {state.mode === "free" && (
            <Range
              label="Change in paid acquisition"
              value={state.paidChange}
              min={-60}
              max={60}
              display={`${state.paidChange > 0 ? "+" : ""}${state.paidChange} pts`}
              onChange={(paidChange) => set({ paidChange })}
            />
          )}
          <div className="callout-ink">
            <small>Owned growth needed</small>
            <strong>
              {requiredLift(state.mode === "scale" ? "scale" : "pilot").toFixed(
                1,
              )}{" "}
              index points
            </strong>
            <p>
              {state.mode === "scale"
                ? "If owned buyers replace paid ones and the total stays the same."
                : "If paid volume stays exactly where it is today."}
            </p>
          </div>
        </section>
        <section className="lab-output">
          <ul className="legend">
            <li>
              <i className="swatch swatch--paid" />
              Paid {percent(1 - r.ownedShare, 1)}
            </li>
            <li>
              <i className="swatch swatch--owned" />
              Owned {percent(r.ownedShare, 1)}
            </li>
          </ul>
          <div
            className="mix-bar"
            role="img"
            aria-label={`Paid ${percent(1 - r.ownedShare)}, owned ${percent(r.ownedShare)}`}
          >
            <i
              className="fill-paid"
              style={{ width: `${(r.paid / max) * 100}%` }}
            />
            <i
              className="fill-owned"
              style={{ width: `${(r.owned / max) * 100}%` }}
            />
            <span
              style={{
                left: `${((r.total * (1 - OWNED_TARGET)) / max) * 100}%`,
              }}
            >
              Target line
            </span>
          </div>
          <p className="hint">
            The owned bar must start at or before the target line. A longer bar
            means more total volume.
          </p>
          <div className="results results--4">
            <Result
              label="Owned share"
              value={percent(r.ownedShare, 1)}
              detail={`Target ${percent(OWNED_TARGET)}`}
            />
            <Result
              label="Total volume"
              value={r.total.toFixed(0)}
              detail={`Today ${r.baseline.toFixed(0)}`}
            />
            <Result
              label="Objective 1"
              value={r.targetMet ? "Met" : "Not met"}
              detail="In this simulation"
              tone={r.targetMet ? "good" : ""}
            />
            <Result
              label="Volume guardrail"
              value={r.volumeHeld ? "Held" : "Broken"}
              detail="Compared with today"
              tone={r.volumeHeld ? "good" : "bad"}
            />
          </div>
          <div className="paths">
            <p>
              <b>With paid volume fixed</b>Owned channels need +
              {requiredLift("pilot").toFixed(1)} points, which is{" "}
              {signed(requiredLift("pilot") / mixScenario().owned)} on today.
              Total volume grows.
            </p>
            <p>
              <b>With total volume fixed</b>Owned channels need +
              {requiredLift("scale").toFixed(1)} points, which is{" "}
              {signed(requiredLift("scale") / mixScenario().owned)} on today.
              Paid volume falls by the same amount.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}

function DiversifyTab({ state, set }) {
  const r = diversification(state.lifts);
  const today = diversification();
  return (
    <>
      <Brief
        title="Do not replace one dependency with another"
        text="Growing owned channels helps only if no single one dominates. The limit applies to the largest owned channel, whichever it is after the changes."
        facts={[
          [
            "Today",
            `${percent(today.largest.share)} in ${today.largest.name.toLowerCase()}`,
          ],
          ["Limit", `${percent(CONCENTRATION_LIMIT)} per channel`],
          ["Scope", "Owned channels only"],
        ]}
      />
      <div className="lab-grid">
        <section className="lab-controls">
          {r.rows.map((row) => (
            <Range
              key={row.id}
              label={row.name}
              value={state.lifts[row.id] ?? 0}
              max={300}
              step={5}
              display={`+${state.lifts[row.id] ?? 0}%`}
              onChange={(value) =>
                set({ lifts: { ...state.lifts, [row.id]: value } })
              }
            />
          ))}
        </section>
        <section className="lab-output">
          <h3>Share of owned acquisition</h3>
          <ul className="share-bars">
            {[...r.rows]
              .sort((a, b) => b.share - a.share)
              .map((row) => (
                <li
                  key={row.id}
                  className={row.share > CONCENTRATION_LIMIT ? "is-over" : ""}
                >
                  <span>{row.name}</span>
                  <div>
                    <i style={{ width: `${(row.share / 0.6) * 100}%` }} />
                    <em
                      style={{ left: `${(CONCENTRATION_LIMIT / 0.6) * 100}%` }}
                    />
                  </div>
                  <b>{percent(row.share, 1)}</b>
                </li>
              ))}
          </ul>
          <p className="hint">
            The vertical mark is the 30% limit. Bars that pass it are labelled
            as over the limit in the result below.
          </p>
          <div className="results">
            <Result
              label="Largest channel"
              value={r.largest.name}
              detail={percent(r.largest.share, 1)}
            />
            <Result
              label="Objective 2"
              value={r.limitMet ? "Met" : "Over the limit"}
              detail="In this simulation"
              tone={r.limitMet ? "good" : "bad"}
            />
            <Result
              label="Owned buyers"
              value={count(r.total)}
              detail={`Today ${count(today.total)} per period`}
            />
          </div>
        </section>
      </div>
    </>
  );
}

function FunnelTab({ state, set }) {
  const f = state.funnel;
  const r = referralFunnel(f);
  const change = (key) => (value) => set({ funnel: { ...f, [key]: value } });
  const people = [
    ["Eligible members", r.eligible],
    ["See the invitation", r.exposed],
    ["Send an invitation", r.sharers],
  ];
  return (
    <>
      <Brief
        title="From a satisfied member to a new buyer"
        text="Invitations multiply, so they are shown apart from the narrowing steps. The last number feeds the pilot economics tab."
        facts={[
          ["Window", "One month"],
          ["Unit", "People"],
          ["Status", "Assumptions"],
        ]}
      />
      <div className="lab-grid">
        <section className="lab-controls">
          <Range
            label="Eligible members per month"
            value={f.eligible}
            min={1000}
            max={30000}
            step={500}
            display={count(f.eligible)}
            onChange={change("eligible")}
          />
          <Range
            label="Members who see the invitation"
            value={f.exposure}
            display={`${f.exposure}%`}
            onChange={change("exposure")}
          />
          <Range
            label="Members who share"
            value={f.participation}
            display={`${f.participation}%`}
            onChange={change("participation")}
          />
          <Range
            label="Invitations per sharing member"
            value={f.invites}
            max={6}
            step={0.1}
            display={f.invites.toFixed(1)}
            onChange={change("invites")}
          />
          <Range
            label="Friends who buy"
            value={f.conversion}
            max={40}
            display={`${f.conversion}%`}
            onChange={change("conversion")}
          />
        </section>
        <section className="lab-output">
          <div className="funnel">
            {people.map(([label, value]) => (
              <div key={label}>
                <i
                  style={{
                    width: `${Math.max(3, (value / r.eligible) * 100)}%`,
                  }}
                />
                <span>{label}</span>
                <b>{count(value)}</b>
              </div>
            ))}
          </div>
          <p className="amplify">
            <b>× {f.invites.toFixed(1)} invitations</b>
            <span>{count(r.invited)} friends invited</span>
          </p>
          <div className="results">
            <Result
              label="Attributed buyers"
              value={count(r.attributed)}
              detail="Per month, tracked by link"
            />
            <Result
              label="Over 12 months"
              value={count(r.attributed * 12)}
              detail="At a constant pace"
            />
            <Result
              label="Truly new"
              value="Not known yet"
              detail="Only the holdout can tell"
              tone="warn"
            />
          </div>
        </section>
      </div>
    </>
  );
}

function EconomicsTab({ state, set }) {
  const p = state.pilot;
  const funnel = referralFunnel(state.funnel);
  const r = pilotEconomics(p, funnel);
  const change = (key) => (value) => set({ pilot: { ...p, [key]: value } });
  const clears = r.roi !== null && r.roi >= HURDLE;
  return (
    <>
      <Brief
        title="Separate attribution from real gain"
        text="Rewards are paid on every attributed purchase. Contribution comes only from purchases that would not have happened anyway."
        facts={[
          ["From the funnel", `${count(r.attributed)} buyers a year`],
          ["Return needed", percent(HURDLE)],
          ["Horizon", "12 months"],
        ]}
      />
      <div className="lab-grid">
        <section className="lab-controls">
          <Range
            label="Truly new purchases"
            value={p.incrementality}
            display={`${p.incrementality}%`}
            onChange={change("incrementality")}
            help="The share only a holdout can measure."
          />
          <Range
            label="Contribution per new buyer"
            value={p.contribution}
            min={20}
            max={240}
            step={2}
            display={money(p.contribution)}
            onChange={change("contribution")}
            help="After product cost, freight, returns and taxes."
          />
          <Range
            label="Reward and handling per purchase"
            value={p.reward}
            max={60}
            display={money(p.reward)}
            onChange={change("reward")}
          />
          <Range
            label="Fixed operation per month"
            value={p.fixedMonthly}
            max={10000}
            step={100}
            display={money(p.fixedMonthly)}
            onChange={change("fixedMonthly")}
          />
          <Range
            label="Team build cost"
            value={p.build}
            max={150000}
            step={1000}
            display={money(p.build)}
            onChange={change("build")}
          />
        </section>
        <section className="lab-output">
          <div
            className={`verdict ${clears ? "verdict--good" : "verdict--warn"}`}
          >
            <div>
              <small>Return after full cost</small>
              <strong>{r.roi === null ? "Not defined" : signed(r.roi)}</strong>
            </div>
            <p>
              {r.roi === null
                ? "Add a cost to calculate a return."
                : clears
                  ? "Clears the return needed. The rule still asks for confirmed lift before expanding."
                  : r.roi > 0
                    ? "Positive, but below the return needed. The rule is to iterate."
                    : "The program loses money in this scenario. The rule is to stop."}
            </p>
          </div>
          <RoiCurve marker={p.incrementality} inputs={p} funnel={funnel} />
          <div className="results">
            <Result
              label="Incremental buyers"
              value={count(r.incremental)}
              detail={`Of ${count(r.attributed)} attributed`}
            />
            <Result
              label="Contribution"
              value={money(r.gain)}
              detail="From incremental buyers only"
            />
            <Result
              label="Full cost"
              value={money(r.cost)}
              detail="Rewards, operation and team"
            />
            <Result
              label="Net result"
              value={money(r.net)}
              detail="Over 12 months"
              tone={r.net >= 0 ? "good" : "bad"}
            />
            <Result
              label="Cost per incremental buyer"
              value={
                r.costPerIncremental === null
                  ? "None yet"
                  : money(r.costPerIncremental)
              }
              detail="Full cost ÷ incremental"
            />
            <Result
              label="Break-even"
              value={
                r.breakEven === null ? "Not defined" : percent(r.breakEven)
              }
              detail="Truly new share needed"
            />
          </div>
          <p className="hint hint--warn">
            <TriangleAlert size={16} />
            Scenario, not forecast. Real margins and costs would need validation
            with Finance.
          </p>
          <button
            type="button"
            className="button button--quiet"
            onClick={() =>
              downloadJson(
                {
                  provenance: "synthetic scenario, not a forecast",
                  funnel: state.funnel,
                  pilot: p,
                  result: r,
                },
                "referral-scenario.json",
              )
            }
          >
            <Download size={16} />
            Download this scenario
          </button>
        </section>
      </div>
    </>
  );
}

export default function Lab({ navigate, detail }) {
  const active = tabs.some(([id]) => id === detail) ? detail : "mix";
  const [state, setState] = useState(initial);
  const set = (patch) => setState((current) => ({ ...current, ...patch }));
  const Tab = useMemo(
    () =>
      ({
        mix: MixTab,
        diversify: DiversifyTab,
        funnel: FunnelTab,
        economics: EconomicsTab,
      })[active],
    [active],
  );
  return (
    <main className="lab">
      <div className="lab-sheet">
        <header className="lab-head">
          <div>
            <h1>Acquisition simulator</h1>
            <p>
              Change one assumption at a time and watch what follows. The
              numbers are illustrative and never describe a real result.
            </p>
          </div>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => setState(initial)}
          >
            <RotateCcw size={16} />
            Reset all assumptions
          </button>
        </header>
        <Tabs
          items={tabs}
          value={active}
          onChange={(id) => navigate(`lab/${id}`)}
          label="Simulator sections"
        />
        <Tab state={state} set={set} />
      </div>
    </main>
  );
}
