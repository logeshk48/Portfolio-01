"use client";

import { useEffect, useRef } from "react";
import { CREED } from "@/lib/about";
import Story from "./Story";

/**
 * The story, then the creed.
 *
 * Each line of the creed rises out of a clip as the scroll reaches it,
 * not on a timer, which plays the same way whether you are reading or
 * not. The reader sets the pace, and the last line only lands when they
 * have arrived at it. One custom property counts 0 to n, every line
 * compares its own index against it in CSS, and nothing re-renders.
 */

const creed = [
  "block font-display text-[clamp(30px,5.4vw,76px)] font-semibold",
  "uppercase leading-[1.06] tracking-[-0.035em]",
].join(" ");

/** counts 0 → steps across a scene's own scroll, into `prop` */
function useScrollCount(
  ref: React.RefObject<HTMLDivElement | null>,
  prop: string,
  steps: number
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty(prop, String(steps));
      return;
    }

    let frame = 0;
    let visible = false;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(el);

    const tick = () => {
      if (visible) {
        const r = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        const raw = total > 0 ? -r.top / total : 0;
        const p = Math.min(1, Math.max(0, raw)) * steps;
        el.style.setProperty(prop, p.toFixed(3));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [ref, prop, steps]);
}

export default function About() {
  const creedScene = useRef<HTMLDivElement>(null);

  useScrollCount(creedScene, "--c", CREED.length);

  return (
    <section id="about" className="relative">
      <Story />

      {/* ── the creed, line by line ──────────────── */}
      <div
        ref={creedScene}
        className="creed-scene relative"
        style={{ "--c": "0" } as React.CSSProperties}
      >
        <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden px-(--gut)">
          {/* the room drifts up while the lines rise — different
              rates is what makes it read as depth */}
          <div className="desk" aria-hidden />
          <div className="desk-scrim" aria-hidden />

          <div className="relative mx-auto max-w-[1080px] text-center">
            <span className="label mb-12 block">Where that leaves me</span>

            {CREED.map((line, i) => (
              <span
                key={line}
                className="creed-line"
                style={{ "--i": i } as React.CSSProperties}
              >
                <span
                  className={`${creed} ${
                    i === CREED.length - 1 ? "ice" : "text-text/55"
                  }`}
                >
                  {line}
                </span>
              </span>
            ))}

            <span className="creed-rule mt-14" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
