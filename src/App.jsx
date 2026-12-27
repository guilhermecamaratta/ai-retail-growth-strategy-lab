import React, { useCallback, useRef, useState } from "react";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Expand,
  FileDown,
  FlaskConical,
  LayoutList,
  ListTree,
  MessageSquareText,
  Minimize2,
  MonitorPlay,
  Smartphone,
} from "lucide-react";
import config from "./config.json";
import {
  Drawer,
  SlideFit,
  useActiveInView,
  useFullscreen,
  useHashRoute,
  useSlideControls,
  useStageWidth,
  PointerTip,
  ZoomButton,
} from "./ui/stage.jsx";
import { AboutBody, ContextStrip, about } from "./ui/about.jsx";
import { HintProvider } from "./ui/hint.jsx";
import { Slide } from "./deck/Slides.jsx";
import { partOf, parts, slides, sources, totalMinutes } from "./deck/slides.js";
import Explore from "./pages/Explore.jsx";
import Lab from "./pages/Lab.jsx";
import Prototype from "./pages/Prototype.jsx";
import Analyst from "./pages/Analyst.jsx";
import Appendix from "./pages/Appendix.jsx";

export const pdfUrl = `${config.repo}/raw/refs/heads/main/docs/presentation.pdf`;
const modes = [
  ["present", "Present", MonitorPlay],
  ["explore", "Explore", LayoutList],
  ["lab", "Lab", FlaskConical],
  ["prototype", "Prototype", Smartphone],
  ["analyst", "Analyst", Bot],
  ["appendix", "Appendix", Archive],
];
const aliases = { workflow: "prototype", agent: "analyst", notes: "appendix" };

function parseRoute(hash) {
  const [head, detail] = hash.split("/");
  const mode = aliases[head] || head;
  if (mode === "print") return { mode };
  if (modes.some(([id]) => id === mode) && mode !== "present")
    return { mode, detail };
  return {
    mode: "present",
    index: Math.max(
      0,
      slides.findIndex((slide) => slide.slug === detail),
    ),
  };
}

function Brand({ navigate, children }) {
  return (
    <button
      type="button"
      className="brand"
      onClick={() => navigate("present")}
      aria-label="Go to the first slide"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 23 13 15l5 5 9-11" />
        <circle cx="27" cy="9" r="3" />
      </svg>
      <span>
        <strong>{config.shortName}</strong>
        <small>{children}</small>
      </span>
    </button>
  );
}

function ModeNav({ mode, navigate }) {
  const row = useActiveInView(mode);
  return (
    <nav className="mode-nav" aria-label="Main navigation" ref={row}>
      {modes.map(([id, label, Icon]) => (
        <button
          type="button"
          key={id}
          className={mode === id ? "is-active" : ""}
          aria-current={mode === id ? "page" : undefined}
          onClick={() => navigate(id)}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
      <a href={pdfUrl} target="_blank" rel="noreferrer">
        <FileDown size={16} />
        <span>PDF</span>
      </a>
    </nav>
  );
}

function Present({ index, navigate }) {
  const slide = slides[index];
  const part = partOf(slide);
  const [panel, setPanel] = useState("");
  const [notes, setNotes] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const slot = useRef(null);
  const stage = useRef(null);
  const [fullscreen, toggleFullscreen] = useFullscreen(stage);
  const width = useStageWidth(slot, [notes]);
  const go = useCallback(
    (step) => {
      const next = Math.min(Math.max(index + step, 0), slides.length - 1);
      if (next !== index) navigate(`present/${slides[next].slug}`);
    },
    [index, navigate],
  );
  const controls = useSlideControls({
    go,
    blocked: Boolean(panel),
    onEscape: () => setNotes(false),
  });
  const partIndex = part ? part.number : index === 0 ? 0 : parts.length + 1;
  return (
    <main className="present">
      <div className="present-head">
        <ContextStrip onOpen={() => setPanel("about")} />
        <div className="present-tools">
          <button type="button" onClick={() => setPanel("index")}>
            <ListTree size={16} />
            Index
          </button>
          <button
            type="button"
            aria-pressed={notes}
            onClick={() => setNotes(!notes)}
          >
            <MessageSquareText size={16} />
            Notes
          </button>
          <button type="button" onClick={() => setPanel("sources")}>
            <BookOpen size={16} />
            Sources
          </button>
          <button type="button" onClick={toggleFullscreen}>
            <Expand size={16} />
            Fullscreen
          </button>
        </div>
      </div>
      <div className={`present-row ${notes ? "has-notes" : ""}`}>
        <div className="stage-slot" ref={slot}>
          <div
            className={`stage ${fullscreen ? "is-fullscreen" : ""} ${zoomed ? "is-zoomed" : ""}`}
            data-scroll={zoomed ? "" : undefined}
            ref={stage}
            {...controls}
            style={!fullscreen && width ? { width } : undefined}
          >
            <SlideFit key={`${slide.slug}-${fullscreen}`} contain={fullscreen}>
              <Slide slide={slide} />
            </SlideFit>
            {fullscreen && (
              <div className="stage-float">
                <button
                  type="button"
                  aria-label="Previous slide"
                  disabled={index === 0}
                  onClick={() => go(-1)}
                >
                  <ArrowLeft size={18} />
                </button>
                <span>
                  {index + 1} of {slides.length}
                </span>
                <button
                  type="button"
                  aria-label="Next slide"
                  disabled={index === slides.length - 1}
                  onClick={() => go(1)}
                >
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Exit fullscreen"
                  onClick={toggleFullscreen}
                >
                  <Minimize2 size={18} />
                </button>
              </div>
            )}
          </div>
          <ZoomButton zoomed={zoomed} onToggle={() => setZoomed(!zoomed)} />
        </div>
        {notes && (
          <aside className="notes">
            <small>Speaker notes, about {slide.minutes} min</small>
            <h2>{slide.nav}</h2>
            <p>{slide.notes}</p>
          </aside>
        )}
      </div>
      <section className="reading" aria-label="Slide text">
        <h1>{slide.title}</h1>
        <p>{slide.message}</p>
        <ul>
          {slide.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
      <footer className="present-foot">
        <button type="button" onClick={() => go(-1)} disabled={index === 0}>
          <ArrowLeft size={18} />
          <span>Previous</span>
        </button>
        <div className="progress">
          <div className="progress-parts">
            {parts.map((item) => (
              <button
                type="button"
                key={item.id}
                className={
                  item.number === partIndex
                    ? "is-active"
                    : item.number < partIndex
                      ? "is-done"
                      : ""
                }
                aria-label={`Go to part ${item.number}: ${item.title}`}
                title={item.title}
                onClick={() =>
                  navigate(
                    `present/${slides.find((entry) => entry.part === item.id).slug}`,
                  )
                }
              >
                <i />
              </button>
            ))}
          </div>
          <small aria-live="polite">
            {part ? `Part ${part.number} of ${parts.length}, ` : ""}slide{" "}
            {index + 1} of {slides.length}
            <PointerTip />
          </small>
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === slides.length - 1}
        >
          <span>Next</span>
          <ArrowRight size={18} />
        </button>
      </footer>
      {panel === "about" && (
        <Drawer
          title={config.shortName}
          kicker={about.segment}
          onClose={() => setPanel("")}
        >
          <AboutBody />
        </Drawer>
      )}
      {panel === "index" && (
        <Drawer
          title="Presentation index"
          kicker={`${slides.length} slides, about ${totalMinutes} minutes`}
          onClose={() => setPanel("")}
        >
          <ol className="index-list">
            {slides.map((item) => (
              <li key={item.slug}>
                {item.part &&
                  slides.find((entry) => entry.part === item.part) === item && (
                    <h3>
                      Part {partOf(item).number}. {partOf(item).title}
                    </h3>
                  )}
                <button
                  type="button"
                  className={item === slide ? "is-active" : ""}
                  onClick={() => {
                    navigate(`present/${item.slug}`);
                    setPanel("");
                  }}
                >
                  <span>{item.number}</span>
                  <strong>{item.nav}</strong>
                  <small>{item.minutes} min</small>
                </button>
              </li>
            ))}
          </ol>
        </Drawer>
      )}
      {panel === "sources" && (
        <Drawer
          title={slide.nav}
          kicker="Where this slide comes from"
          onClose={() => setPanel("")}
        >
          <div className="source-list">
            {slide.sources.map((id) => (
              <article key={id}>
                <small>{sources[id].kind}</small>
                <h3>{sources[id].title}</h3>
                <p>{sources[id].text}</p>
              </article>
            ))}
          </div>
          <p className="drawer-note">
            All data is synthetic. No real company is represented and no
            commercial result is claimed.
          </p>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/METHODOLOGY.md`}
            target="_blank"
            rel="noreferrer"
          >
            Read the full methodology
          </a>
        </Drawer>
      )}
    </main>
  );
}

const Print = () => (
  <main className="print">
    {slides.map((slide) => (
      <section key={slide.slug} className="print-page">
        <SlideFit fixed>
          <Slide slide={slide} />
        </SlideFit>
      </section>
    ))}
  </main>
);

export default function App() {
  const [route, navigate] = useHashRoute(parseRoute);
  if (route.mode === "print") return <Print />;
  const slide = route.mode === "present" ? slides[route.index] : null;
  const pages = {
    explore: Explore,
    lab: Lab,
    prototype: Prototype,
    analyst: Analyst,
    appendix: Appendix,
  };
  const Page = pages[route.mode];
  return (
    <HintProvider>
      <div className={`app app--${route.mode}`}>
        <header className="topbar">
          <Brand navigate={navigate}>{about.brandLine}</Brand>
          <ModeNav mode={route.mode} navigate={navigate} />
          <p className="topbar-note">Fictional company, synthetic data</p>
        </header>
        {slide ? (
          <Present index={route.index} navigate={navigate} />
        ) : (
          <Page navigate={navigate} detail={route.detail} />
        )}
        {!slide && (
          <footer className="page-foot">
            <span>
              Product, design, frontend and backend by Guilherme Camaratta
            </span>
            <span>
              Independent educational study. Synthetic data, no affiliation with
              any company.
            </span>
          </footer>
        )}
      </div>
    </HintProvider>
  );
}
