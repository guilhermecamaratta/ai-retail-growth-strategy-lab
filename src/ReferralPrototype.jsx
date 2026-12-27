import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Gift,
  ShieldCheck,
  Smartphone,
  RotateCcw,
  Users,
} from "lucide-react";
const steps = [
  "Invitation preview",
  "Qualified purchase",
  "Safety window",
  "Reward approval",
];
export default function ReferralPrototype() {
  const [step, setStep] = useState(0);
  return (
    <section className="referral-demo">
      <div className="section-intro">
        <span className="badge">
          Interactive referral prototype · synthetic scenario
        </span>
        <h2>
          Make the invitation simple.
          <br />
          Keep the reward accountable.
        </h2>
        <p>
          Presenter controls stay outside the customer device. Every transition
          is a local demonstration.
        </p>
      </div>
      <div className="referral-grid">
        <aside className="referral-controls">
          <h3>Journey controls</h3>
          <p>Advance one valid step at a time.</p>
          {steps.map((label, i) => (
            <button
              key={label}
              className={step === i ? "active" : step > i ? "complete" : ""}
              onClick={() => setStep(i)}
              disabled={i > step + 1}
            >
              <span>{step > i ? <Check size={13} /> : i + 1}</span>
              <strong>{label}</strong>
            </button>
          ))}
          <button className="secondary" onClick={() => setStep(0)}>
            <RotateCcw size={13} />
            Restart demo
          </button>
          <div className="assumptions">
            <h3>Simulation only</h3>
            <p>
              No contacts are accessed. No invitation is sent and no reward is
              issued.
            </p>
          </div>
        </aside>
        <div className="phone-stage">
          <span>CUSTOMER EXPERIENCE · LOCAL PREVIEW</span>
          <div className="phone-device">
            <div className="phone-status">
              <strong>9:41</strong>
              <span>••• ▰</span>
            </div>
            <div className="phone-brand">
              <strong>My rewards</strong>
              <span>Personal demo</span>
            </div>
            <div className="phone-content">
              <div className="phone-gift">
                <Gift size={42} />
              </div>
              <span className="phone-kicker">INVITE A FRIEND</span>
              <h2>
                {step === 0
                  ? "A good discovery is worth sharing."
                  : step === 1
                    ? "Your friend made a qualifying purchase."
                    : step === 2
                      ? "A little time to make sure everything is right."
                      : "Your reward is ready in this demo."}
              </h2>
              <p>
                {step === 0
                  ? "Introduce a friend to something they will enjoy. A reward follows a qualifying purchase and a completed safety window."
                  : step === 1
                    ? "The purchase was simulated successfully. The reward remains pending while the safety window is open."
                    : step === 2
                      ? "The simulated order has cleared the safety window. The reward can now be approved."
                      : "The journey is complete. Your friend can begin a new invitation cycle after meeting the same conditions."}
              </p>
              <div className="phone-reward">
                <span>YOUR DEMO REWARD</span>
                <strong>$9</strong>
                <small>
                  {step < 3
                    ? "Pending the qualifying steps"
                    : "Approved in local simulation"}
                </small>
              </div>
              <button
                disabled={step === 3}
                onClick={() => setStep(Math.min(3, step + 1))}
              >
                {
                  [
                    "Preview the next step",
                    "View reward status",
                    "Complete the demo",
                    "Demo completed",
                  ][step]
                }
                <ArrowRight size={16} />
              </button>
              <div className="phone-trust">
                <ShieldCheck size={13} />
                <span>Clear conditions. No real account connected.</span>
              </div>
            </div>
            <div className="phone-bottom">
              <span>Home</span>
              <strong>Rewards</strong>
              <span>Profile</span>
            </div>
          </div>
        </div>
        <aside className="referral-evidence">
          <h3>Decision evidence</h3>
          <div>
            <Users />
            <strong>One acquisition origin</strong>
            <p>
              A new buyer is counted once. Assisted influences are tracked
              separately.
            </p>
          </div>
          <div>
            <ShieldCheck />
            <strong>Qualification before reward</strong>
            <p>A simulated purchase and safety window precede approval.</p>
          </div>
          <div>
            <Gift />
            <strong>Attribution is not causality</strong>
            <p>
              The decision lab tests incremental contribution after reward and
              pilot costs.
            </p>
          </div>
          <span className="badge">Human-owned pilot</span>
        </aside>
      </div>
    </section>
  );
}
