import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { JourneySteps, Phone, journey } from "../ui/Phone.jsx";

const behind = [
  {
    check: "The order was delivered and kept",
    owner: "Order service",
    why: "Asking before delivery would invite people to recommend something they have not tried.",
  },
  {
    check: "The member chooses how to share",
    owner: "Member",
    why: "No contacts are read and no message is sent by the store.",
  },
  {
    check: "The friend is new and gets one benefit",
    owner: "Eligibility rules",
    why: "One buyer keeps one origin. Other influences are recorded apart.",
  },
  {
    check: "Delivery confirmed and return window closed",
    owner: "Reward rules",
    why: "Releasing credit earlier would reward cancelled orders and abuse.",
  },
  {
    check: "The new buyer meets the same conditions",
    owner: "Eligibility rules",
    why: "The loop repeats only through real, valid purchases.",
  },
];

export default function Prototype() {
  const [step, setStep] = useState(0);
  const current = behind[step];
  return (
    <main className="prototype">
      <header className="page-head">
        <h1>Member referral journey</h1>
        <p>
          The phone shows only the customer's view. Presenter controls and
          business rules stay outside the device. Nothing is sent, stored or
          paid.
        </p>
      </header>
      <div className="prototype-grid">
        <section className="prototype-steps">
          <h2>Follow the journey</h2>
          <JourneySteps step={step} onSelect={setStep} />
          <button
            type="button"
            className="button button--quiet"
            onClick={() => setStep(0)}
          >
            <RotateCcw size={16} />
            Restart
          </button>
        </section>
        <Phone
          step={step}
          onNext={() => setStep((step + 1) % journey.length)}
        />
        <aside className="ink-panel" aria-live="polite">
          <h3>Behind this screen</h3>
          <dl>
            <div>
              <dt>Check</dt>
              <dd>{current.check}</dd>
            </div>
            <div>
              <dt>Owner</dt>
              <dd>{current.owner}</dd>
            </div>
            <div>
              <dt>Reason</dt>
              <dd>{current.why}</dd>
            </div>
          </dl>
          <section>
            <h4>What the pilot must prove</h4>
            <p>
              The invited group brings more new buyers than the holdout, and the
              contribution covers the full cost.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
