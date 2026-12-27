import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

// Every slide is authored on one fixed canvas and scaled to the space available.
export const CANVAS = { width: 1440, height: 810 };

export function useHashRoute(parse) {
  const read = () => parse(window.location.hash.replace(/^#\/?/, ""));
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => {
      setRoute(read());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const navigate = useCallback((path) => {
    window.location.hash = `/${path}`;
  }, []);
  return [route, navigate];
}

export function SlideFit({ children, fixed = false, contain = false }) {
  const ref = useRef(null);
  const [scale, setScale] = useState(null);
  useLayoutEffect(() => {
    if (fixed) return undefined;
    const element = ref.current;
    const fit = () => {
      const byWidth = element.clientWidth / CANVAS.width;
      const byHeight = element.clientHeight / CANVAS.height;
      setScale(contain ? Math.min(byWidth, byHeight) : byWidth);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fixed, contain]);
  if (fixed) return <div className="slide-fixed">{children}</div>;
  return (
    <div
      className={`slide-fit ${contain ? "slide-fit--contain" : ""}`}
      ref={ref}
    >
      <div
        className="slide-canvas"
        style={{
          transform: `scale(${scale ?? 1})`,
          visibility: scale ? "visible" : "hidden",
          marginLeft: contain
            ? Math.max(
                0,
                ((ref.current?.clientWidth || 0) -
                  CANVAS.width * (scale ?? 1)) /
                  2,
              )
            : 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}

const editable = "input, textarea, select, [contenteditable='true']";

// Keyboard, wheel and swipe navigation, paused while a panel is open or a field is focused.
export function useSlideControls({ go, blocked, onEscape }) {
  const lastWheel = useRef(0);
  const touch = useRef(null);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onEscape?.();
      if (
        blocked ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.repeat ||
        event.target?.closest?.(editable)
      )
        return;
      if (["ArrowRight", "PageDown"].includes(event.key)) {
        event.preventDefault();
        go(1);
      }
      if (["ArrowLeft", "PageUp"].includes(event.key)) {
        event.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, blocked, onEscape]);
  return {
    onWheel(event) {
      if (
        blocked ||
        event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        Math.abs(event.deltaY) < 30 ||
        event.target.closest?.("[data-scroll]")
      )
        return;
      const now = Date.now();
      if (now - lastWheel.current < 850) return;
      lastWheel.current = now;
      go(event.deltaY > 0 ? 1 : -1);
    },
    onTouchStart(event) {
      touch.current = event.target.closest?.("button, input, [data-scroll]")
        ? null
        : event.touches[0].clientX;
    },
    onTouchEnd(event) {
      if (blocked || touch.current === null) return;
      const distance = event.changedTouches[0].clientX - touch.current;
      if (Math.abs(distance) > 60) go(distance < 0 ? 1 : -1);
      touch.current = null;
    },
  };
}

export function useFullscreen(ref) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const sync = () => setActive(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [ref]);
  const toggle = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await ref.current?.requestFullscreen();
    } catch {
      // The browser may refuse fullscreen. The slide stays usable in the page.
    }
  }, [ref]);
  return [active, toggle];
}

export function useStageWidth(slotRef, dependencies) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return undefined;
    const fit = () => {
      const box = slot.getBoundingClientRect();
      const ratio = CANVAS.width / CANVAS.height;
      const roomy = window.innerWidth > 900 && box.height > 240;
      setWidth(
        Math.floor(roomy ? Math.min(box.width, box.height * ratio) : box.width),
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(slot);
    return () => observer.disconnect();
  }, dependencies);
  return width;
}

export function Drawer({ title, kicker, onClose, children }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, []);
  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="drawer-head">
          <div>
            {kicker && <small>{kicker}</small>}
            <h2>{title}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            ref={closeRef}
            onClick={onClose}
            aria-label="Close panel"
          >
            <X size={20} />
          </button>
        </header>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  );
}

export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  display,
  help,
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="range">
      <span className="range-head">
        <span>{label}</span>
        <output>{display ?? value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--fill": `${fill}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {help && <small>{help}</small>}
    </label>
  );
}

// Keeps the selected item visible when a navigation row scrolls sideways on small screens.
export function useActiveInView(dependency) {
  const ref = useRef(null);
  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector(".is-active");
    if (!active || row.scrollWidth <= row.clientWidth) return;
    row.scrollLeft =
      active.offsetLeft -
      row.offsetLeft -
      (row.clientWidth - active.offsetWidth) / 2;
  }, [dependency]);
  return ref;
}

export function Tabs({ items, value, onChange, label }) {
  const row = useActiveInView(value);
  return (
    <div className="tabs" role="tablist" aria-label={label} ref={row}>
      {items.map(([id, text]) => (
        <button
          type="button"
          key={id}
          role="tab"
          aria-selected={value === id}
          className={value === id ? "is-active" : ""}
          onClick={() => onChange(id)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function downloadJson(value, name) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// On a small screen the slide can be read at a larger size and moved sideways.
export function ZoomButton({ zoomed, onToggle }) {
  const Icon = zoomed ? ZoomOut : ZoomIn;
  return (
    <div className="zoom">
      <button type="button" aria-pressed={zoomed} onClick={onToggle}>
        <Icon size={17} />
        {zoomed ? "Fit the slide" : "Zoom in"}
      </button>
      <p>
        {zoomed ? "Move the slide sideways. Tap" : "Tap"} any item for details.
      </p>
    </div>
  );
}

export const PointerTip = () => (
  <span className="pointer-tip">Point at any item for details</span>
);
