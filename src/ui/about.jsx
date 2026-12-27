import React from "react";
import { Info } from "lucide-react";
import about from "../about.json" with { type: "json" };

export { about };

// Says what kind of company the study is about, next to the slide on every screen size.
export function ContextStrip({ onOpen }) {
  return (
    <div className="context-strip">
      <strong>{about.segment}</strong>
      <p>{about.line}</p>
      <button type="button" onClick={onOpen}>
        <Info size={16} />
        About this project
      </button>
    </div>
  );
}

export function AboutBody() {
  return (
    <div className="about">
      <section>
        <h3>The company</h3>
        <p>{about.company}</p>
      </section>
      <section>
        <h3>Who takes part</h3>
        <dl>
          {about.people.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h3>The problem</h3>
        <p>{about.problem}</p>
      </section>
      <section>
        <h3>What the study does</h3>
        <p>{about.study}</p>
      </section>
      <section>
        <h3>Words used here</h3>
        <dl>
          {about.terms.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="about-note">
        Independent personal study by Guilherme Camaratta, who worked alone on
        the product strategy, the interface, the frontend and the backend. The
        company, the people and the data are fictional.
      </p>
    </div>
  );
}
