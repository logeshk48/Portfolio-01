"use client";

import { useEffect, useRef } from "react";

/**
 * The name, edge to edge, lit by the pointer.
 *
 * Drawn as SVG text with a fixed textLength, so it fills the width
 * exactly whatever font has loaded. The outline is always there; a
 * second copy is filled and masked to a pool of light that follows
 * the pointer. Without a pointer the light follows the scroll.
 */
export default function Wordmark() {
  const svg = useRef<SVGSVGElement>(null);
  const light = useRef<SVGRadialGradientElement>(null);

  useEffect(() => {
    const el = svg.current;
    const g = light.current;
    if (!el || !g) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = { x: 500, y: 90 };
    const at = { x: 500, y: 90 };
    let frame = 0;

    const place = () => {
      at.x += (target.x - at.x) * 0.12;
      at.y += (target.y - at.y) * 0.12;
      const t = `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`;
      g.setAttribute("gradientTransform", t);
      const gap = Math.abs(target.x - at.x) + Math.abs(target.y - at.y);
      frame = gap > 0.2 ? requestAnimationFrame(place) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 1000;
      target.y = ((e.clientY - r.top) / r.height) * 180;
      wake();
    };
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = 1 - (r.top + r.height / 2) / window.innerHeight;
      target.x = 120 + Math.min(1, Math.max(0, p * 2)) * 760;
      wake();
    };

    const host = el.closest("footer") ?? el;
    if (fine) host.addEventListener("pointermove", onMove as EventListener);
    else window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove as EventListener);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const text = {
    x: 6,
    y: 158,
    textLength: 988,
    lengthAdjust: "spacingAndGlyphs" as const,
    className: "wordmark-text",
  };

  return (
    <svg ref={svg} viewBox="0 0 1000 180" className="wordmark" aria-hidden>
      <defs>
        <radialGradient
          ref={light}
          id="wm-light"
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="300"
          gradientTransform="translate(500 90)"
        >
          <stop offset="0" stopColor="#63e8ff" />
          <stop offset="0.45" stopColor="#7c5cff" />
          <stop offset="1" stopColor="#7c5cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <text {...text} fill="none" stroke="#4b4780" strokeWidth="1.6">
        LOGESH K
      </text>
      {/* page colour over the inner half of the stroke, which leaves a
          clean outer edge even where a font's strokes overlap */}
      <text {...text} fill="#0a0a18">
        LOGESH K
      </text>
      <text {...text} fill="url(#wm-light)">
        LOGESH K
      </text>
    </svg>
  );
}
