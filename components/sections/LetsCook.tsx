"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import CookPortal from "./CookPortal";
import Reveal from "@/components/ui/Reveal";
import { CAPABILITIES, LETSCOOK } from "@/lib/letscook";

/**
 * You arrive here through the O in COOK (see CookPortal), into the
 * company's own kitchen: its colours, its lettering, its services.
 *
 * The identity pins on the left while the capabilities pass on the
 * right. Whichever one is nearest the middle of the screen is lit and
 * the rest wait in the dark, so there is always one thing to read.
 *
 * Every row keeps its full height all the time — only light changes —
 * so nothing jumps under the reader's thumb.
 */

const btnSolid = [
  "pill-btn pill-ink label-lg border",
  "transition-colors duration-500",
].join(" ");

export default function LetsCook() {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rows = list.current?.querySelectorAll<HTMLElement>(".cap");
    if (!rows) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          (e.target as HTMLElement).dataset.on = String(e.isIntersecting);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <section id="letscook" className="cook relative">
      <CookPortal />

      <div className="px-(--gut) max-lg:py-24">
        <div className="grid grid-cols-[0.9fr_1.1fr] gap-20 max-lg:grid-cols-1 max-lg:gap-16">
          {/* ── pinned ─────────────────────────────── */}
          <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center">
            <Reveal>
              <h2 className="cook-title">
                <span className="sticker">Let&apos;s</span>
                <br />
                <span className="sticker">Cook</span>
              </h2>
            </Reveal>

            <Reveal delay={100}>
              <p className="cook-line">{LETSCOOK.line}</p>
              <p className="mt-4 max-w-[36ch] text-[18px] leading-[1.6]">
                A technology company I build with a team,
                alongside my full-time work, for{" "}
                {LETSCOOK.audience.toLowerCase()}.
              </p>
            </Reveal>

            <Reveal delay={200}>
              <div className="mt-9">
                <Link
                  href={LETSCOOK.url}
                  target="_blank"
                  rel="noreferrer"
                  className={btnSolid}
                >
                  <span>letscooktech.com</span>
                  <span className="arw" aria-hidden>
                    &#8599;
                  </span>
                </Link>
              </div>
            </Reveal>
          </div>

          {/* ── scrolling ──────────────────────────── */}
          <div ref={list} className="lg:py-[34svh]">
            {CAPABILITIES.map((c) => (
              <article key={c.title} className="cap">
                <h3 className="cap-title">{c.title}</h3>
                <p className="cap-blurb">{c.blurb}</p>
                <ul className="cap-list">
                  {c.detail.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
