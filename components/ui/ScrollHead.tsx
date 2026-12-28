"use client";

import { useEffect, useRef } from "react";

/**
 * A section title set as large as the screen allows.
 *
 * The two lines start pushed apart and slide into register as the
 * title reaches the middle of the screen, then carry on past it. The
 * reader moves the type; nothing plays on a timer.
 */
export default function ScrollHead({
  top,
  bottom,
}: {
  top: string;
  bottom: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    const tick = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const k = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty("--k", Math.min(1, Math.max(-1, k)).toFixed(4));
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  return (
    <h2 ref={ref} className="scroll-head">
      <span>{top}</span> <span className="ice">{bottom}</span>
    </h2>
  );
}
