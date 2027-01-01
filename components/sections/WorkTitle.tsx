"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { WORK } from "@/lib/work";

/**
 * Selected Work.
 *
 * The word has four letters and there are four projects, so each letter
 * is one of them: printed on that project's paper, with its cutout
 * standing behind. They come up as the title scrolls in, and pressing a
 * letter goes to the project.
 */
const LETTERS = ["W", "O", "R", "K"];

/** how wide each cutout stands behind its letter, in hundredths of it */
const WIDE: Record<string, number> = { aegis: 56, fitlog: 104, gcc: 52, corpus: 80 };

export default function WorkTitle() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // set from here, so without scripts the cutouts are simply up
    el.dataset.up = "false";
    const io = new IntersectionObserver(
      ([e]) => {
        // they duck again only once the title is off the screen
        if (e.intersectionRatio > 0.35) el.dataset.up = "true";
        else if (!e.isIntersecting) el.dataset.up = "false";
      },
      { threshold: [0, 0.36] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    const to = document.querySelectorAll<HTMLElement>("#work [data-slot]")[i];
    if (!to) return;
    const y = to.getBoundingClientRect().top + window.scrollY;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y });
  };

  return (
    <div className="wt">
      <div className="wt-top">
        <h2 aria-label="Selected Work">
          <span aria-hidden>Selected</span>
        </h2>
        <p>
          Four apps I built end to end. Pick a letter, then pick up the phone
          and look around. The screens are real, the data in them is made up.
        </p>
      </div>

      <div ref={ref} className="wt-row">
        {WORK.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            className="wt-tile"
            data-sheet={i % 2 ? "ice" : "violet"}
            style={{ "--i": i, "--wide": WIDE[p.slug] } as React.CSSProperties}
            aria-label={`Go to ${p.name}`}
            onClick={() => go(i)}
          >
            <span className="wt-cut" aria-hidden>
              <Image
                src={p.slug === "corpus" ? "/img/work/cut/corpus-top.webp" : p.cut.src}
                alt=""
                width={p.slug === "corpus" ? 566 : p.cut.w}
                height={p.slug === "corpus" ? 402 : p.cut.h}
                sizes="(max-width: 767px) 48vw, 26vw"
              />
            </span>
            <span className="wt-letter" aria-hidden>
              {LETTERS[i]}
            </span>
            <span className="wt-name" aria-hidden>
              {p.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
