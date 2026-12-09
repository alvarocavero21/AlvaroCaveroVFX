"use client";

import { useCallback, useEffect, useRef, useState, Children } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useIntroDone } from "@/lib/intro";
import { START_SECTION, setCurrentSection } from "@/lib/section";

const DURATION = 800;
const EASING   = "cubic-bezier(0.76, 0, 0.24, 1)";

// Single source of truth — dots and TOTAL are ALWAYS derived from here
const SECTIONS = [
  { name: "Hero"     },
  { name: "Showreel" },
  { name: "Work"     },
  { name: "Contact"  },
] as const;
const TOTAL = SECTIONS.length; // 4 — immutable
// what the up / down hints call each section
const HINT_NAMES = ["Home", "Demo Reel", "Work", "Contact"] as const;

// ── Up / down hints ───────────────────────────────────────────────────────────
// Right edge (sm and up): "Demo Reel" above with an arrow up, "Contact" below with an arrow down, and so on for
// whatever is above and below the current section. Phones: two small labels, top and bottom centre. Click = go there.
function SectionHint({ dir, target, onGo }: { dir: "up" | "down"; target: number; onGo: (i: number) => void }) {
  const up = dir === "up";
  const name = HINT_NAMES[target];
  const arrow = (
    <svg className="hint-arrow w-4 h-4" style={{ color: "var(--accent)", animation: `${up ? "hint-bob-up" : "hint-bob-down"} 1.8s ease-in-out infinite` }}
      fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d={up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
    </svg>
  );
  const track = (
    <span className="relative block w-[2px] h-10 overflow-hidden rounded-full" style={{ background: "rgba(127,127,127,0.25)" }} aria-hidden>
      <span className="absolute left-0 block w-[2px] h-5"
        style={{ background: "linear-gradient(to bottom, transparent, var(--accent), transparent)", animation: `${up ? "hint-run-up" : "hint-run-down"} 1.8s ease-in-out infinite` }} />
    </span>
  );
  const label = (
    <span className="text-[12px] font-medium tracking-[0.42em] uppercase group-hover:brightness-125 transition-all duration-300"
      style={{ fontFamily: "Inter, sans-serif", writingMode: "vertical-rl", color: "var(--accent)", textShadow: "0 0 10px color-mix(in srgb, var(--accent) 55%, transparent)" }}>
      {name}
    </span>
  );
  return (
    <>
      {/* sm and up: vertical, on the right edge, above / below the section dots */}
      <motion.button
        type="button"
        aria-label={`Scroll ${dir} to ${name}`}
        onClick={() => onGo(target)}
        initial={{ opacity: 0, y: up ? -10 : 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: up ? -10 : 10 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="group hidden sm:flex flex-col items-center gap-3"
        style={{ position: "fixed", right: 18, zIndex: 99998, cursor: "pointer", background: "none", border: "none", padding: 0, ...(up ? { top: 96 } : { bottom: 36 }) }}
      >
        {up ? <>{arrow}{track}{label}</> : <>{label}{track}{arrow}</>}
      </motion.button>
      {/* phones: a small label at the top or bottom centre */}
      <motion.button
        type="button"
        aria-label={`Scroll ${dir} to ${name}`}
        onClick={() => onGo(target)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="flex sm:hidden items-center gap-1.5 text-[10px] font-medium tracking-[0.3em] uppercase"
        style={{
          position: "fixed", left: 0, right: 0, margin: "0 auto", width: "max-content", zIndex: 99998, ...(up ? { top: 70 } : { bottom: 14 }),
          fontFamily: "Inter, sans-serif", color: "var(--accent)", padding: "5px 12px", borderRadius: 999,
          background: "color-mix(in srgb, var(--bg-primary) 70%, transparent)", border: "1px solid rgba(var(--accent-rgb),0.25)",
        }}
      >
        {up ? <>{arrow}{name}</> : <>{name}{arrow}</>}
      </motion.button>
    </>
  );
}

// ── Per-dot component ─────────────────────────────────────────────────────────
function NavDot({
  isActive,
  isLight,
  name,
  onClick,
}: {
  isActive: boolean;
  isLight: boolean;
  name: string;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
      <span
        style={{
          position: "absolute",
          right: "calc(100% + 12px)",
          fontSize: 9,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
          fontFamily: "Inter, sans-serif",
          color: isActive
            ? "var(--accent)"
            : isLight ? "rgba(26,26,26,0.5)" : "rgba(255,255,255,0.45)",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          opacity: hovered ? 1 : 0,
          transform: hovered ? "translateX(0)" : "translateX(8px)",
          fontVariationSettings: isActive ? "'wght' 700" : hovered ? "'wght' 500" : "'wght' 300",
          transition: "opacity 0.25s ease, transform 0.25s ease, font-variation-settings 0.3s ease",
        }}
      >
        {name}
      </span>

      <button
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={`Go to ${name}`}
        style={{
          width:  isActive ? 10 : hovered ? 8 : 6,
          height: isActive ? 10 : hovered ? 8 : 6,
          borderRadius: "50%",
          background: isActive
            ? "var(--accent)"
            : hovered
            ? "rgba(var(--accent-rgb), 0.55)"
            : isLight ? "rgba(26,26,26,0.22)" : "rgba(255,255,255,0.28)",
          border: "none",
          padding: 0,
          outline: "none",
          cursor: "pointer",
          transition: "all 0.35s cubic-bezier(0.23,1,0.32,1)",
          animation: isActive ? "dot-pulse 2.2s ease-in-out infinite" : "none",
          boxShadow: isActive ? "0 0 10px rgba(var(--accent-rgb),0.5)" : "none",
        }}
      />
    </div>
  );
}

// ── Main container ────────────────────────────────────────────────────────────
export default function SnapScrollContainer({ children }: { children: React.ReactNode }) {
  // the site opens on Work (lib/section.ts); Home and the Demo Reel are above it, Contact below
  const [current, setCurrent] = useState(START_SECTION);
  const { theme } = useTheme();
  const isLight       = theme === "light";
  const transitioning = useRef(false);
  const currentRef    = useRef(START_SECTION);
  const touchStartY   = useRef(0);
  const introDone     = useIntroDone();

  const goTo = useCallback((next: number) => {
    if (next < 0 || next >= TOTAL) return;
    if (next === currentRef.current) return;
    transitioning.current = true;
    currentRef.current    = next;
    setCurrentSection(next);
    setCurrent(next);
    window.dispatchEvent(new CustomEvent("snap-section", { detail: next }));
    setTimeout(() => { transitioning.current = false; }, DURATION + 100);
  }, []);

  // Prevent browser scroll-restoration from moving the page; announce the starting section to whatever listens
  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    setCurrentSection(START_SECTION);
    window.dispatchEvent(new CustomEvent("snap-section", { detail: START_SECTION }));
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      // Let internally-scrollable elements (e.g. Projects card list) scroll first
      const target = e.target as HTMLElement;
      let el: HTMLElement | null = target;
      while (el && el !== document.body) {
        const s = window.getComputedStyle(el);
        const isScrollable =
          (s.overflowY === "auto" || s.overflowY === "scroll") &&
          el.scrollHeight > el.clientHeight;
        if (isScrollable) {
          if (e.deltaY < 0 && el.scrollTop > 0) return;
          if (e.deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) return;
        }
        el = el.parentElement;
      }
      e.preventDefault();
      if (transitioning.current) return;
      if (e.deltaY > 0) goTo(currentRef.current + 1);
      else              goTo(currentRef.current - 1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown"].includes(e.key)) { e.preventDefault(); goTo(currentRef.current + 1); }
      if (["ArrowUp",   "PageUp"  ].includes(e.key)) { e.preventDefault(); goTo(currentRef.current - 1); }
    };

    // Touch: same idea as wheel — if the swipe started inside a scrollable element
    // (e.g. Projects card list) that wasn't at its edge, let it scroll instead of snapping
    let touchScrollEl: HTMLElement | null = null;
    let touchStartScroll = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
      touchScrollEl = null;
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body) {
        const s = window.getComputedStyle(el);
        if ((s.overflowY === "auto" || s.overflowY === "scroll") && el.scrollHeight > el.clientHeight) {
          touchScrollEl = el;
          touchStartScroll = el.scrollTop;
          break;
        }
        el = el.parentElement;
      }
    };
    const onTouchEnd   = (e: TouchEvent) => {
      if (transitioning.current) return;
      const d = touchStartY.current - e.changedTouches[0].clientY;
      if (touchScrollEl) {
        const atTop    = touchStartScroll <= 0;
        const atBottom = touchStartScroll + touchScrollEl.clientHeight >= touchScrollEl.scrollHeight - 2;
        if (d >  50 && !atBottom) return;
        if (d < -50 && !atTop)    return;
      }
      if      (d >  50) goTo(currentRef.current + 1);
      else if (d < -50) goTo(currentRef.current - 1);
    };

    const onGoto = (e: Event) => {
      transitioning.current = false;
      goTo((e as CustomEvent<number>).detail);
    };

    window.addEventListener("wheel",      onWheel,      { passive: false });
    window.addEventListener("keydown",    onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend",   onTouchEnd,   { passive: true });
    window.addEventListener("snap-goto",  onGoto);

    return () => {
      window.removeEventListener("wheel",      onWheel);
      window.removeEventListener("keydown",    onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend",   onTouchEnd);
      window.removeEventListener("snap-goto",  onGoto);
    };
  }, [goTo]);

  // Collect panels — all 4 children; each gets its own 100vh slot in the strip
  const panels = Children.toArray(children);

  return (
    <>
      {/*
        Outer window: fixed, clips to viewport.
        Inner strip: all sections stacked top-to-bottom (total height = TOTAL × 100vh).
        Navigation = translateY(-current × 100vh) on the inner strip.
        No z-index fighting, no stacking context issues — every section is always in the DOM.
      */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden" }}>
        <div
          style={{
            width: "100%",
            transform: `translateY(-${current * 100}vh)`,
            transition: `transform ${DURATION}ms ${EASING}`,
            willChange: "transform",
          }}
        >
          {panels.map((panel, i) => (
            <div
              key={i}
              style={{ width: "100%", height: "100vh", overflow: "hidden", position: "relative" }}
            >
              {panel}
            </div>
          ))}

          {/* Padding slots if somehow fewer than TOTAL children are passed */}
          {Array.from({ length: Math.max(0, TOTAL - panels.length) }).map((_, i) => (
            <div key={`pad-${i}`} style={{ width: "100%", height: "100vh" }} />
          ))}
        </div>
      </div>

      {/* Editorial section counter — bottom-left */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          bottom: 32,
          left: 32,
          zIndex: 99999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 2,
          pointerEvents: "none",
          userSelect: "none",
          fontFamily: "'Courier New', monospace",
        }}
      >
        <span
          style={{
            fontSize: 11,
            letterSpacing: "0.22em",
            color: isLight ? "rgba(26,26,26,0.45)" : "rgba(var(--accent-rgb),0.65)",
            lineHeight: 1,
            transition: "color 0.4s ease",
          }}
        >
          {String(current + 1).padStart(2, "0")}
        </span>
        <div style={{ width: 18, height: 1, background: isLight ? "rgba(26,26,26,0.15)" : "rgba(var(--accent-rgb),0.25)", transition: "background 0.4s ease" }} />
        <span
          style={{
            fontSize: 9,
            letterSpacing: "0.18em",
            color: isLight ? "rgba(26,26,26,0.20)" : "rgba(var(--accent-rgb),0.30)",
            lineHeight: 1,
            transition: "color 0.4s ease",
          }}
        >
          {String(TOTAL).padStart(2, "0")}
        </span>
      </div>

      {/* Navigation dots — always exactly TOTAL, driven by SECTIONS constant, never by panels */}
      <nav
        aria-label="Section navigation"
        style={{
          position: "fixed",
          right: 24,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 99999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 16,
        }}
      >
        {SECTIONS.map(({ name }, i) => (
          <NavDot
            key={i}
            isActive={i === current}
            isLight={isLight}
            name={name}
            onClick={() => { transitioning.current = false; goTo(i); }}
          />
        ))}
      </nav>

      {/* What's above and below: shown once the intro has finished, swapped on every section change */}
      {introDone && (
        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
            {current > 0 && (
              <SectionHint dir="up" target={current - 1} onGo={(i) => { transitioning.current = false; goTo(i); }} />
            )}
            {current < TOTAL - 1 && (
              <SectionHint dir="down" target={current + 1} onGo={(i) => { transitioning.current = false; goTo(i); }} />
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}
