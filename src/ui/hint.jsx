import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

// One shared detail card for the whole app. It opens on hover, keyboard focus or tap,
// and it lives outside the scaled slide, so its text always has a readable size.
const HintContext = createContext(null);
const CARD_ID = "detail-card";
const GAP = 12;

// Beside a tall element, below or above any other, and always inside the window.
function place(anchor, card, pointerX) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const clampX = (x) => Math.max(GAP, Math.min(width - card.width - GAP, x));
  const clampY = (y) => Math.max(GAP, Math.min(height - card.height - GAP, y));
  const middle =
    anchor.width > 420 && pointerX ? pointerX : anchor.left + anchor.width / 2;
  const x = clampX(middle - card.width / 2);
  const y = clampY(anchor.top + anchor.height / 2 - card.height / 2);
  const right = anchor.right + GAP;
  const left = anchor.left - GAP - card.width;
  const below = anchor.bottom + GAP;
  const above = anchor.top - GAP - card.height;
  const beside = [
    right + card.width <= width - GAP && { left: right, top: y },
    left >= GAP && { left, top: y },
  ];
  const stacked = [
    below + card.height <= height - GAP && { left: x, top: below },
    above >= GAP && { left: x, top: above },
  ];
  const tall = anchor.height > 150 && anchor.height > anchor.width * 0.8;
  const options = tall ? [...beside, ...stacked] : [...stacked, ...beside];
  return options.find(Boolean) ?? { left: x, top: clampY(below) };
}

function Card({ hint, anchor, pointerX }) {
  const ref = useRef(null);
  const [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    setPosition(
      place(
        anchor.getBoundingClientRect(),
        ref.current.getBoundingClientRect(),
        pointerX,
      ),
    );
  }, [hint, anchor]);
  return createPortal(
    <aside
      ref={ref}
      id={CARD_ID}
      role="tooltip"
      className={`tip tip--${hint.tone ?? "plain"}`}
      style={position ?? { left: 0, top: 0, visibility: "hidden" }}
    >
      <div key={hint.title} className="tip-inner">
        <header>
          {hint.kind && <small>{hint.kind}</small>}
          <strong>{hint.title}</strong>
        </header>
        {hint.text && <p>{hint.text}</p>}
        {hint.stats && (
          <div className="tip-stats">
            {hint.stats.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>
        )}
        {hint.lead && (
          <p className={`tip-lead tip--${hint.lead.tone ?? "plain"}`}>
            <small>{hint.lead.label}</small>
            <span>{hint.lead.name}</span>
            <b>{hint.lead.value}</b>
          </p>
        )}
        {hint.bars && (
          <section className="tip-bars">
            {hint.bars.title && <h4>{hint.bars.title}</h4>}
            <ul>
              {hint.bars.items.map((item) => (
                <li key={item.name} className={`tip--${item.tone ?? "plain"}`}>
                  <span>{item.name}</span>
                  <i>
                    <em
                      style={{
                        width: `${Math.max(1, Math.min(1, item.share) * 100)}%`,
                      }}
                    />
                  </i>
                  <b>{item.value}</b>
                </li>
              ))}
            </ul>
          </section>
        )}
        {hint.rows && (
          <dl>
            {hint.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {hint.list && (
          <ul className="tip-list">
            {hint.list.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {hint.formula && <p className="tip-formula">{hint.formula}</p>}
        {hint.note && <footer>{hint.note}</footer>}
      </div>
    </aside>,
    document.fullscreenElement ?? document.body,
  );
}

export function HintProvider({ children }) {
  const [active, setActive] = useState(null);
  const timer = useRef(null);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setActive(null);
  }, []);
  const show = useCallback((anchor, hint, pointerX) => {
    clearTimeout(timer.current);
    setActive({ anchor, hint, pointerX });
  }, []);
  const leave = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), 110);
  }, []);
  useEffect(() => {
    if (!active) return undefined;
    const outside = (event) => {
      if (!active.anchor.contains(event.target)) hide();
    };
    const onKey = (event) => event.key === "Escape" && hide();
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", hide);
    for (const name of ["hashchange", "resize"])
      window.addEventListener(name, hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", hide);
      for (const name of ["hashchange", "resize"])
        window.removeEventListener(name, hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, [active, hide]);
  const actions = useMemo(() => ({ show, leave, hide }), [show, leave, hide]);
  return (
    <HintContext.Provider value={actions}>
      {children}
      {active && <Card {...active} />}
    </HintContext.Provider>
  );
}

// Returns the props that connect an element to the detail card.
// Outside a provider, as in the printed PDF, it returns nothing and the slide stays static.
export function useHint() {
  const actions = useContext(HintContext);
  return useCallback(
    (hint, onActive) => {
      if (!actions || !hint) return {};
      const open = (event) => {
        actions.show(event.currentTarget, hint, event.clientX);
        onActive?.();
      };
      return {
        tabIndex: 0,
        "data-hint": hint.title,
        "aria-describedby": CARD_ID,
        onPointerEnter: (event) => event.pointerType !== "touch" && open(event),
        onPointerLeave: actions.leave,
        onFocus: (event) =>
          event.target === event.currentTarget &&
          event.currentTarget.matches(":focus-visible") &&
          open(event),
        onBlur: actions.hide,
        onClick: open,
      };
    },
    [actions],
  );
}

// True on the site and false in the printed PDF, where nothing should move.
export const useLive = () => Boolean(useContext(HintContext));

// The same connection for a mark inside a chart, which has no text of its own to announce.
export const mark = (bind, hint, onActive) => ({
  ...bind(hint, onActive),
  role: "img",
  "aria-label": hint?.title,
});

// A dotted term inside a sentence, with its explanation in the detail card.
export function Term({ children, hint }) {
  const bind = useHint();
  return (
    <span className="tip-term" {...bind(hint)}>
      {children}
    </span>
  );
}
