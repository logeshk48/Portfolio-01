"use client";

import { useState } from "react";
import BallPit from "./BallPit";
import GlassField from "./GlassField";
import { STACK } from "@/lib/stack";

/**
 * Six panes of glass, filling the screen. Hovering one opens it and
 * squeezes the rest.
 *
 * Closed panes are ribbed and bend the light behind them; the open one
 * is clear (see GlassField). Contiguous slices with hairline dividers read
 * as one band — gaps and rounded corners would turn the same thing
 * back into six boxes sitting near each other.
 *
 * Each panel is a real button, not a div wearing role="button". The
 * browser then handles focus, Enter and Space for free — a div has to
 * have all three written by hand, and that is the most commonly
 * botched accessibility pattern on the web.
 */

/** where each panel sits between ice (0) and violet (1) */
const HUE = [0, 0.75, 0.25, 1, 0.5, 0.1];

export default function Stack() {
  const [open, setOpen] = useState(0);

  return (
    <section id="stack" className="relative">
      <div className="stack-wall">
        <GlassField hue={HUE[open]} />

        <div className="stack-top">
          <h2 className="stack-title">
            My <span className="ice">Stack</span>
          </h2>
          <p className="stack-lede">
            What I build with, from the first line of a component to a model
            answering in production.
          </p>
        </div>

        <div className="panels relative flex max-lg:flex-col">
          {STACK.map((group, i) => {
            const isOpen = i === open;

            return (
              <button
                key={group.label}
                type="button"
                className="panel"
                data-on={isOpen}
                onMouseEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                onClick={() => setOpen(i)}
                aria-expanded={isOpen}
              >
                {/* the ghost mark, mostly cropped by the slice */}
                <svg
                  className="panel-ghost"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d={group.icon} />
                </svg>

                {/* ── collapsed ────────────────────── */}
                <div className="panel-spine">
                  <span className="panel-vert font-display text-[20px] font-semibold uppercase tracking-[0.06em]">
                    {group.label}
                  </span>
                </div>

                {/* ── open ─────────────────────────── */}
                <div className="panel-face">
                  <svg
                    className="ink text-ice"
                    viewBox="0 0 24 24"
                    width="36"
                    height="36"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d={group.icon} pathLength={1} />
                  </svg>

                  <h3 className="mt-6 font-display text-[clamp(36px,5.2vw,84px)] font-semibold uppercase leading-none tracking-[-0.025em] text-text">
                    {group.label}
                  </h3>

                  <p className="mt-4 max-w-[30ch] text-[17px] font-light leading-[1.6] text-text/80">
                    {group.note}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-x-10 gap-y-0">
                    {group.items.map((s, k) => (
                      <span
                        key={s}
                        className="panel-item"
                        style={{ "--i": k } as React.CSSProperties}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <BallPit />
    </section>
  );
}