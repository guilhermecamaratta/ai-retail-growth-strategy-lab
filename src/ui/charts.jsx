import React, { useState } from "react";
import { periodHints, returnHint, roiHint } from "../deck/hints.js";
import { mark, useHint } from "./hint.jsx";
import {
  RATIO_THRESHOLD,
  HURDLE,
  mixByPeriod,
  money,
  percent,
  pilotEconomics,
  rankedChannels,
  signals,
} from "../lib/model.js";

const scale = (domain, range) => (value) =>
  range[0] +
  ((value - domain[0]) / (domain[1] - domain[0])) * (range[1] - range[0]);

// Volume and cost use different units, so they get two plots that share the same columns.
export function MixChart() {
  const bind = useHint();
  const periods = mixByPeriod();
  const [active, setActive] = useState(periods.length - 1);
  const width = 1180;
  const step = 218;
  const left = 70;
  const y = scale([0, 140], [300, 30]);
  const c = scale([20, 50], [96, 14]);
  const x = (index) => left + 46 + index * step;
  const current = periods[active];
  return (
    <div className="mix-chart">
      <div className="mix-plots">
        <div className="chart-title">
          <strong>Buyers acquired</strong>
          <span>Index, first period = 100</span>
          <ul className="legend">
            <li>
              <i className="swatch swatch--paid" />
              Paid
            </li>
            <li>
              <i className="swatch swatch--owned" />
              Owned
            </li>
          </ul>
        </div>
        <svg
          viewBox={`0 0 ${width} 330`}
          role="group"
          aria-label={`Paid share by period: ${periods.map((p) => percent(p.paidShare)).join(", ")}`}
        >
          {[0, 50, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={left}
                x2={width - 20}
                y1={y(tick)}
                y2={y(tick)}
                className="grid"
              />
              <text
                x={left - 12}
                y={y(tick) + 5}
                textAnchor="end"
                className="tick"
              >
                {tick}
              </text>
            </g>
          ))}
          {periods.map((p, index) => (
            <g
              key={p.period}
              className={index === active ? "column is-active" : "column"}
              {...mark(bind, periodHints[index], () => setActive(index))}
            >
              <rect
                x={x(index) - 40}
                y="10"
                width={step}
                height="315"
                className="hit"
              />
              <rect
                x={x(index)}
                y={y(p.paidIndex)}
                width="138"
                height={y(0) - y(p.paidIndex)}
                className="fill-paid grow"
              />
              <rect
                x={x(index)}
                y={y(p.index)}
                width="138"
                height={y(p.paidIndex) - y(p.index) - 3}
                rx="4"
                className="fill-owned grow"
              />
              <text
                x={x(index) + 69}
                y={y(p.paidIndex / 2) + 6}
                textAnchor="middle"
                className="on-fill"
              >
                {percent(p.paidShare)}
              </text>
              <text
                x={x(index) + 69}
                y={y(p.index) - 9}
                textAnchor="middle"
                className="value"
              >
                {Math.round(p.index)}
              </text>
              <text
                x={x(index) + 69}
                y="323"
                textAnchor="middle"
                className="tick"
              >
                Period {p.period}
              </text>
            </g>
          ))}
        </svg>
        <div className="chart-title chart-title--second">
          <strong>Cost per paid buyer</strong>
          <span>US dollars</span>
        </div>
        <svg
          viewBox={`0 0 ${width} 116`}
          role="group"
          aria-label={`Cost per paid buyer: ${periods.map((p) => money(p.paidCost)).join(", ")}`}
        >
          <line
            x1={left}
            x2={width - 20}
            y1={c(20)}
            y2={c(20)}
            className="grid"
          />
          <polyline
            points={periods
              .map((p, index) => `${x(index) + 69},${c(p.paidCost)}`)
              .join(" ")}
            className="line-cost draw"
            pathLength="1"
          />
          {periods.map((p, index) => (
            <g
              key={p.period}
              className="cost-point"
              {...mark(bind, periodHints[index], () => setActive(index))}
            >
              <rect
                x={x(index) - 40}
                y="0"
                width={step}
                height="116"
                className="hit"
              />
              <circle
                cx={x(index) + 69}
                cy={c(p.paidCost)}
                r={index === active ? 8 : 6}
                className="dot-cost"
              />
              {[0, 4, active].includes(index) && (
                <text
                  x={x(index) + 69}
                  y={c(p.paidCost) - 14}
                  textAnchor="middle"
                  className="value"
                >
                  {money(p.paidCost)}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <dl className="mix-readout" aria-live="polite">
        <div className="mix-readout-head">
          <dt>Selected</dt>
          <dd>Period {current.period}</dd>
        </div>
        <div>
          <dt>Paid share</dt>
          <dd>{percent(current.paidShare)}</dd>
        </div>
        <div>
          <dt>Owned share</dt>
          <dd>{percent(current.ownedShare)}</dd>
        </div>
        <div>
          <dt>Buyers</dt>
          <dd>{current.total.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>Cost per paid buyer</dt>
          <dd>{money(current.paidCost)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function ReturnMatrix() {
  const bind = useHint();
  const rows = rankedChannels();
  const [active, setActive] = useState("referral");
  const x = scale([0, 8], [90, 1240]);
  const y = scale([0, 20], [420, 24]);
  const labelLeft = (row) => row.effort >= 6;
  const drop = (row) => (row.id === "search" ? 22 : 0);
  return (
    <svg
      className="matrix"
      viewBox="0 0 1260 470"
      role="group"
      aria-label="Contribution per dollar of cost against sprints of effort for six owned channels"
    >
      <rect
        x={x(0)}
        y={y(20)}
        width={x(4) - x(0)}
        height={y(RATIO_THRESHOLD) - y(20)}
        className="zone zone--first"
      />
      <rect
        x={x(4)}
        y={y(20)}
        width={x(8) - x(4)}
        height={y(RATIO_THRESHOLD) - y(20)}
        className="zone"
      />
      <rect
        x={x(0)}
        y={y(RATIO_THRESHOLD)}
        width={x(8) - x(0)}
        height={y(0) - y(RATIO_THRESHOLD)}
        className="zone zone--low"
      />
      <text x={x(0) + 16} y={y(20) + 28} className="zone-label">
        Higher return, less effort
      </text>
      <text
        x={x(8) - 16}
        y={y(20) + 28}
        textAnchor="end"
        className="zone-label"
      >
        Higher return, more effort
      </text>
      <text x={x(0) + 16} y={y(0) - 16} className="zone-label">
        Lower return, less effort
      </text>
      <text x={x(8) - 16} y={y(0) - 16} textAnchor="end" className="zone-label">
        Lower return, more effort
      </text>
      <line
        x1={x(0)}
        x2={x(8)}
        y1={y(RATIO_THRESHOLD)}
        y2={y(RATIO_THRESHOLD)}
        className="threshold"
      />
      <text
        x={x(8) - 16}
        y={y(RATIO_THRESHOLD) - 10}
        textAnchor="end"
        className="threshold-label"
      >
        10 to 1 threshold
      </text>
      {[0, 5, 10, 15, 20].map((tick) => (
        <text
          key={tick}
          x={x(0) - 14}
          y={y(tick) + 5}
          textAnchor="end"
          className="tick"
        >
          {tick}
        </text>
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((tick) => (
        <text
          key={tick}
          x={x(tick)}
          y={y(0) + 24}
          textAnchor="middle"
          className="tick"
        >
          {tick}
        </text>
      ))}
      <text x={x(4)} y={y(0) + 48} textAnchor="middle" className="axis">
        Effort, in team sprints
      </text>
      <text
        x="26"
        y={(y(0) + y(20)) / 2}
        textAnchor="middle"
        transform={`rotate(-90 26 ${(y(0) + y(20)) / 2})`}
        className="axis"
      >
        Contribution per dollar of cost
      </text>
      {rows.map((row, index) => (
        <g
          key={row.id}
          className={`bubble ${row.id === active ? "is-active" : ""}`}
          {...mark(bind, returnHint(row, index + 1), () => setActive(row.id))}
        >
          <circle cx={x(row.effort)} cy={y(row.ratio)} r="40" className="hit" />
          <circle
            cx={x(row.effort)}
            cy={y(row.ratio)}
            r="17"
            className="bubble-ring"
          />
          <circle
            cx={x(row.effort)}
            cy={y(row.ratio)}
            r="13"
            className="bubble-dot"
          />
          <text
            x={x(row.effort) + (labelLeft(row) ? -28 : 28)}
            y={y(row.ratio) - 2 + drop(row)}
            textAnchor={labelLeft(row) ? "end" : "start"}
            className="bubble-name"
          >
            {row.name}
          </text>
          <text
            x={x(row.effort) + (labelLeft(row) ? -28 : 28)}
            y={y(row.ratio) + 18 + drop(row)}
            textAnchor={labelLeft(row) ? "end" : "start"}
            className="bubble-detail"
          >
            {row.ratio.toFixed(1)} to 1, {row.effort} sprints
          </text>
        </g>
      ))}
    </svg>
  );
}

export function RoiCurve({ marker = 45, inputs, funnel }) {
  const bind = useHint();
  const [probe, setProbe] = useState(null);
  const at = (share) =>
    pilotEconomics({ ...inputs, incrementality: share }, funnel);
  const now = at(marker);
  const top = Math.max(0.8, Math.ceil(((at(70).roi ?? 0) + 0.05) * 5) / 5);
  const x = scale([0, 70], [64, 600]);
  const y = scale([-1, top], [326, 18]);
  const threshold = (value) => (value === null ? null : value * 100);
  const breakEven = threshold(now.breakEven);
  const hurdle = threshold(now.hurdleShare);
  if (now.roi === null) return null;
  return (
    <svg
      className="roi-curve"
      viewBox="0 0 620 372"
      onPointerLeave={() => setProbe(null)}
      role="group"
      aria-label={`Return by share of truly new purchases. Break-even at ${breakEven.toFixed(0)} percent.`}
    >
      {[-1, -0.5, 0, 0.5, 1, 2]
        .filter((tick) => tick <= top)
        .map((tick) => (
          <g key={tick}>
            <line
              x1="64"
              x2="600"
              y1={y(tick)}
              y2={y(tick)}
              className={tick === 0 ? "grid grid--zero" : "grid"}
            />
            <text x="54" y={y(tick) + 5} textAnchor="end" className="tick">
              {tick === 0
                ? "0%"
                : `${tick > 0 ? "+" : "−"}${Math.abs(tick * 100)}%`}
            </text>
          </g>
        ))}
      <line
        x1="64"
        x2="600"
        y1={y(HURDLE)}
        y2={y(HURDLE)}
        className="threshold"
      />
      <text x="70" y={y(HURDLE) - 8} className="threshold-label">
        Return needed: 25%
      </text>
      <line
        x1={x(0)}
        y1={y(at(0).roi)}
        x2={x(70)}
        y2={y(at(70).roi)}
        className="line-roi"
      />
      {breakEven <= 70 && (
        <g>
          <circle cx={x(breakEven)} cy={y(0)} r="6" className="dot-open" />
          <text x={x(breakEven) + 6} y={y(0) + 24} className="note">
            Break-even {breakEven.toFixed(0)}%
          </text>
        </g>
      )}
      {hurdle <= 70 && (
        <circle cx={x(hurdle)} cy={y(HURDLE)} r="6" className="dot-open" />
      )}
      <circle
        cx={x(Math.min(marker, 70))}
        cy={y(Math.min(top, now.roi))}
        r="9"
        className="dot-roi"
      />
      {[0, 20, 40, 60].map((tick) => (
        <text
          key={tick}
          x={x(tick)}
          y="348"
          textAnchor="middle"
          className="tick"
        >
          {tick}%
        </text>
      ))}
      {probe !== null && at(probe).roi <= top && (
        <g className="probe">
          <line x1={x(probe)} x2={x(probe)} y1="18" y2="326" />
          <circle cx={x(probe)} cy={y(at(probe).roi)} r="8" />
        </g>
      )}
      {Array.from({ length: 15 }, (_, index) => index * 5).map((share) => (
        <rect
          key={share}
          x={x(share) - 19}
          y="10"
          width="38"
          height="318"
          className="hit"
          {...bind(roiHint(share, inputs, funnel), () => setProbe(share))}
          tabIndex={undefined}
        />
      ))}
      <text x="332" y="369" textAnchor="middle" className="axis">
        Share of attributed purchases that are truly new
      </text>
    </svg>
  );
}

export const signalRows = signals;
