import React, { useState } from "react";
import config from "../config.json";
import { Range } from "../ui/stage.jsx";
import { AnalystMap } from "../deck/Slides.jsx";
import {
  channelTable,
  count,
  funnelDefaults,
  money,
  percent,
  pilotDefaults,
  sampleSizePerArm,
} from "../lib/model.js";

const channelNotes = [
  [
    "Organic search",
    "Improve category and guide pages for shoppers who already show intent.",
    "Visits and first orders by page group, compared with untouched pages.",
  ],
  [
    "App stores",
    "Test screenshots, copy and ratings prompts after a good delivery.",
    "Install to first order, by store listing version.",
  ],
  [
    "Direct and brand",
    "Bring back lapsed members with useful reasons to return.",
    "Reactivated buyers against a holdout, not opens or clicks.",
  ],
  [
    "Partners and creators",
    "Pay for verified new buyers instead of traffic.",
    "New buyers per partner after removing overlap with paid media.",
  ],
  [
    "Store to digital",
    "Offer sign-up at the counter with a clear benefit and consent.",
    "First digital order from store sign-ups who are new to the retailer.",
  ],
];

function SampleSize() {
  const [rate, setRate] = useState(4);
  const [lift, setLift] = useState(25);
  const size = sampleSizePerArm(rate / 100, lift / 100);
  const weeks = Math.ceil(((size * 2) / funnelDefaults.eligible) * 4.345);
  return (
    <section className="sheet">
      <h2>How large should the test be?</h2>
      <p>
        A two-group comparison with 5% significance and 80% power. Change the
        inputs to see how small effects need much larger groups.
      </p>
      <div className="sample">
        <div>
          <Range
            label="New buyers in the holdout"
            value={rate}
            min={1}
            max={12}
            step={0.5}
            display={`${rate}%`}
            onChange={setRate}
          />
          <Range
            label="Smallest lift worth detecting"
            value={lift}
            min={10}
            max={60}
            step={5}
            display={`${lift}%`}
            onChange={setLift}
          />
        </div>
        <dl>
          <div>
            <dt>People in each group</dt>
            <dd>{count(size)}</dd>
          </div>
          <div>
            <dt>
              Time at {count(funnelDefaults.eligible)} eligible members a month
            </dt>
            <dd>{weeks} weeks</dd>
          </div>
        </dl>
      </div>
      <ul className="plain-list">
        <li>
          Fix the size and the end date before starting. Do not stop early
          because the result looks good.
        </li>
        <li>
          Compare everyone who was assigned, including members who never shared.
        </li>
        <li>
          Check that both groups have the planned proportion before reading the
          result.
        </li>
        <li>
          Friends can belong to both groups, so assign by household or store
          area when overlap is likely.
        </li>
      </ul>
    </section>
  );
}

export default function Appendix() {
  const rows = channelTable();
  return (
    <main className="appendix">
      <header className="page-head">
        <h1>Appendix</h1>
        <p>
          Data, assumptions and methods behind the study, plus what was built.
        </p>
      </header>
      <section className="sheet">
        <h2>Channel data and assumptions</h2>
        <p>
          Buyers and cost come from the generated history. Contribution, uplift,
          confidence and effort are declared assumptions.
        </p>
        <div className="table-scroll" data-scroll>
          <table>
            <thead>
              <tr>
                <th>Channel</th>
                <th>Buyers, last period</th>
                <th>Cost per buyer</th>
                <th>12-month contribution</th>
                <th>Return per dollar</th>
                <th>Assumed uplift</th>
                <th>Confidence</th>
                <th>Effort</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{count(row.buyers)}</td>
                  <td>{money(row.costPerBuyer)}</td>
                  <td>{money(row.value)}</td>
                  <td>{row.ratio.toFixed(1)}</td>
                  <td>{row.owned ? percent(row.uplift) : "Not ranked"}</td>
                  <td>{row.owned ? percent(row.confidence) : "Not ranked"}</td>
                  <td>{row.owned ? `${row.effort} sprints` : "Not ranked"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="sheet">
        <h2>Pilot assumptions</h2>
        <dl className="facts">
          <div>
            <dt>Eligible members a month</dt>
            <dd>{count(funnelDefaults.eligible)}</dd>
          </div>
          <div>
            <dt>Exposure, sharing and purchase</dt>
            <dd>
              {funnelDefaults.exposure}%, {funnelDefaults.participation}% and{" "}
              {funnelDefaults.conversion}%
            </dd>
          </div>
          <div>
            <dt>Invitations per sharing member</dt>
            <dd>{funnelDefaults.invites}</dd>
          </div>
          <div>
            <dt>Contribution per new buyer</dt>
            <dd>{money(pilotDefaults.contribution)}</dd>
          </div>
          <div>
            <dt>Reward and handling</dt>
            <dd>{money(pilotDefaults.reward)} per attributed purchase</dd>
          </div>
          <div>
            <dt>Operation and team</dt>
            <dd>
              {money(pilotDefaults.fixedMonthly)} a month and{" "}
              {money(pilotDefaults.build)} once
            </dd>
          </div>
        </dl>
      </section>
      <SampleSize />
      <section className="sheet">
        <h2>The other channels after the pilot</h2>
        <div className="table-scroll" data-scroll>
          <table>
            <thead>
              <tr>
                <th>Channel</th>
                <th>First improvement</th>
                <th>How to measure it</th>
              </tr>
            </thead>
            <tbody>
              {channelNotes.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="sheet sheet--ink">
        <h2>Analyst architecture</h2>
        <AnalystMap />
      </section>
      <section className="sheet">
        <h2>What was built</h2>
        <p>
          Guilherme Camaratta defined the product strategy and built the
          interface, the data generator, the decision model, the analyst tools
          and the local backend. It is an independent educational study with
          fictional data and no link to any company.
        </p>
        <p className="links">
          <a
            className="text-link"
            href={config.repo}
            target="_blank"
            rel="noreferrer"
          >
            Source code
          </a>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/METHODOLOGY.md`}
            target="_blank"
            rel="noreferrer"
          >
            Methodology
          </a>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/ARCHITECTURE.md`}
            target="_blank"
            rel="noreferrer"
          >
            Architecture
          </a>
        </p>
      </section>
    </main>
  );
}
