import React, { Fragment } from "react";
import { MonitorPlay } from "lucide-react";
import { SlideFit } from "../ui/stage.jsx";
import { Slide } from "../deck/Slides.jsx";
import { parts, slides, sources } from "../deck/slides.js";

const jump = (id) =>
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

export default function Explore({ navigate }) {
  return (
    <main className="explore">
      <header className="explore-hero">
        <h1>Read the argument at your own pace</h1>
        <p>
          Every slide with its conclusion, supporting points and sources. The
          charts and controls stay interactive here.
        </p>
        <button
          type="button"
          className="button"
          onClick={() => navigate("present")}
        >
          <MonitorPlay size={17} />
          Start the presentation
        </button>
      </header>
      <div className="explore-layout">
        <nav className="explore-index" aria-label="Slides">
          {slides.map((slide) => (
            <Fragment key={slide.slug}>
              {slide.part &&
                slides.find((item) => item.part === slide.part) === slide && (
                  <strong>
                    {parts.find((part) => part.id === slide.part).title}
                  </strong>
                )}
              <button type="button" onClick={() => jump(`slide-${slide.slug}`)}>
                <span>{slide.number}</span>
                {slide.nav}
              </button>
            </Fragment>
          ))}
        </nav>
        <div className="explore-list">
          {slides.map((slide) => {
            const part =
              slide.part &&
              slides.find((item) => item.part === slide.part) === slide &&
              parts.find((item) => item.id === slide.part);
            return (
              <Fragment key={slide.slug}>
                {part && (
                  <section className="explore-part">
                    <h2>
                      <span>Part {part.number}</span>
                      {part.title}
                    </h2>
                    <dl>
                      <div>
                        <dt>Question</dt>
                        <dd>{part.question}</dd>
                      </div>
                      <div>
                        <dt>Short answer</dt>
                        <dd>{part.answer}</dd>
                      </div>
                    </dl>
                  </section>
                )}
                <article className="explore-item" id={`slide-${slide.slug}`}>
                  <div className="explore-stage">
                    <SlideFit>
                      <Slide slide={slide} />
                    </SlideFit>
                  </div>
                  <div className="explore-copy">
                    <div>
                      <h3>{slide.title}</h3>
                      <ul>
                        {slide.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="explore-side">
                      <button
                        type="button"
                        className="button button--quiet"
                        onClick={() => navigate(`present/${slide.slug}`)}
                      >
                        <MonitorPlay size={16} />
                        Present from here
                      </button>
                      <details>
                        <summary>Sources</summary>
                        {slide.sources.map((id) => (
                          <p key={id}>
                            <b>{sources[id].title}</b> {sources[id].text}
                          </p>
                        ))}
                      </details>
                    </div>
                  </div>
                </article>
              </Fragment>
            );
          })}
        </div>
      </div>
    </main>
  );
}
