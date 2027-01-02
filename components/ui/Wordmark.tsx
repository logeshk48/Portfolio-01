"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The name, edge to edge, with him standing behind it.
 *
 * Drawn as SVG text with a fixed textLength, so it fills the width
 * exactly whatever font has loaded. At rest it is only an outline.
 * Move over the left half and he rises from behind it in one portrait;
 * cross to the right and the other comes up instead. His head clears
 * the letters, the letters stay in front of the rest of him, and both
 * lean a little with the pointer, so there is depth between them.
 *
 * Nobody has to find this by accident: the first time the name comes
 * into view it plays by itself, one portrait then the other, and the
 * second stays up until a mouse takes over.
 *
 * A click brings up both and keeps them; another lets them go. On a
 * phone there is only room for one at a size worth seeing: the end of
 * the page brings up one and then the other, and a tap swaps them.
 */

const POOL = 230; // how far the light in the letters reaches
const OPEN = 1500; // far enough to light the whole name
const SINK = 250; // how far down he waits
const TALL = 1.8; // on a phone the name is small, so he stands bigger

/** the two portraits, in units of the 1000 wide name */
const LEFT = { src: "/img/me/left.webp", x: 92, y: -82, w: 372, h: 320 };
const RIGHT = { src: "/img/me/right.webp", x: 570, y: -84, w: 350, h: 308 };

export default function Wordmark() {
  const svg = useRef<SVGSVGElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false); // the pictures, once needed
  const wide = useRef(false);
  const wake = useRef(() => {});

  const swap = useRef(() => {});
  useEffect(() => {
    wide.current = open;
    swap.current();
    wake.current();
  }, [open]);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setReady(true);
        io.disconnect();
      },
      { rootMargin: "1200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lights = el.querySelectorAll("radialGradient");
    const men = [".wm-left", ".wm-right"].map((s) =>
      el.querySelectorAll<SVGGElement>(s)
    );
    const front = el.querySelector<SVGElement>(".wm-front")!;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const phone = !fine && window.innerWidth < 768;

    const target = { x: 290, y: 90 };
    const at = { x: 290, y: 90, r: 0 };
    const up = [0, 0];
    const speed = [0, 0];
    let near = false; // is anyone here
    let both = false; // the end of the page, without a mouse
    let frame = 0;

    const place = () => {
      const all = wide.current || both;
      const r = all ? OPEN : near ? POOL : 0;
      const k = still ? 1 : 0.12;
      at.x += (target.x - at.x) * k;
      at.y += (target.y - at.y) * k;
      at.r += (r - at.r) * (still ? 1 : all ? 0.035 : 0.1);

      const t =
        `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) ` +
        `scale(${Math.max(0.001, at.r).toFixed(2)})`;
      lights.forEach((g) => g.setAttribute("gradientTransform", t));

      let moving =
        Math.abs(target.x - at.x) +
        Math.abs(target.y - at.y) +
        Math.abs(r - at.r);

      men.forEach((layers, i) => {
        const mine = i === 0 ? target.x < 515 : target.x >= 515;
        const want = (all && !phone) || ((near || all) && mine) ? 1 : 0;
        if (still) up[i] = want;
        else {
          // a spring: he comes up a touch too far and settles
          speed[i] = (speed[i] + (want - up[i]) * 0.022) * 0.83;
          up[i] += speed[i];
        }
        moving += Math.abs(want - up[i]) * 100 + Math.abs(speed[i]) * 100;
        // behind the letters, so he moves the other way and less
        const lean = still ? 0 : (500 - at.x) * 0.016;
        const nod = still ? 0 : (90 - at.y) * 0.03;
        const down = (1 - up[i]) * SINK * (phone ? TALL : 1) + nod;
        // grown from where he stands, and kept inside the screen
        const grow = phone
          ? ` translate(${i ? 690 : 330} 158) scale(${TALL}) translate(${i ? -745 : -278} -158)`
          : "";
        layers.forEach((g) =>
          g.setAttribute(
            "transform",
            `translate(${lean.toFixed(2)} ${down.toFixed(2)})${grow}`
          )
        );
      });
      front.style.opacity = (Math.min(1, Math.max(up[0], up[1])) * 0.55).toFixed(3);
      frame = moving > 0.3 ? requestAnimationFrame(place) : 0;
    };
    swap.current = () => {
      if (phone && both) target.x = target.x < 515 ? 745 : 290;
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    wake.current();

    // the first look is free
    const timers: number[] = [];
    const show = (x: number, after: number) =>
      timers.push(
        window.setTimeout(() => {
          near = true;
          target.x = x;
          wake.current();
        }, after)
      );
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        show(290, 250);
        show(745, 2300);
      },
      { threshold: 0.75 }
    );

    const move = (e: Event) => {
      seen.disconnect();
      timers.forEach(clearTimeout);
      const { clientX, clientY } = e as PointerEvent;
      const r = el.getBoundingClientRect();
      target.x = ((clientX - r.left) / r.width) * 1000;
      target.y = ((clientY - r.top) / r.height) * 180;
      near = true;
      wake.current();
    };
    const leave = () => {
      near = false;
      wake.current();
    };
    const scroll = () => {
      const left =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY;
      // one, then the other, then both as the page comes to rest
      near = left < 190;
      if (left < 24 && !both) target.x = 745;
      if (left > 24) target.x = left > 100 ? 290 : 745;
      both = left < 24;
      wake.current();
    };

    const host = el.parentElement ?? el;
    if (fine) {
      seen.observe(el);
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
    } else window.addEventListener("scroll", scroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      seen.disconnect();
      timers.forEach(clearTimeout);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  const text = {
    x: 6,
    y: 158,
    textLength: 988,
    lengthAdjust: "spacingAndGlyphs" as const,
    className: "wordmark-text",
  };
  const light = {
    gradientUnits: "userSpaceOnUse" as const,
    cx: 0,
    cy: 0,
    r: 1,
    gradientTransform: "translate(290 90) scale(0.001)",
  };
  const area = { x: -40, y: -340, width: 1080, height: 520 };
  const him = (
    <>
      {[LEFT, RIGHT].map((m, i) => (
        <g
          key={m.src}
          className={i ? "wm-right" : "wm-left"}
          transform={`translate(0 ${SINK})`}
        >
          {ready && (
            <image
              href={m.src}
              x={m.x}
              y={m.y}
              width={m.w}
              height={m.h}
              preserveAspectRatio="xMidYMin meet"
            />
          )}
        </g>
      ))}
    </>
  );

  return (
    <button
      type="button"
      className="wordmark-btn"
      aria-pressed={open}
      aria-label={open ? "Hide my photos" : "Show my photos"}
      onClick={() => setOpen(!open)}
    >
      <svg ref={svg} viewBox="0 0 1000 180" className="wordmark" aria-hidden>
        <defs>
          {/* the violet rim that runs ahead of the picture */}
          <radialGradient id="wm-rim" {...light}>
            <stop offset="0.6" stopColor="#63e8ff" />
            <stop offset="0.86" stopColor="#7c5cff" />
            <stop offset="1" stopColor="#7c5cff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wm-pool" {...light}>
            <stop offset="0.6" stopColor="#fff" />
            <stop offset="0.9" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="wm-lit" maskUnits="userSpaceOnUse" {...area}>
            <rect {...area} fill="url(#wm-pool)" />
          </mask>
          {/* full strength above the letters, stepping back between them */}
          <linearGradient id="wm-fall" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="158">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.62" stopColor="#fff" stopOpacity="0.72" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
          </linearGradient>
          <mask id="wm-back" maskUnits="userSpaceOnUse" {...area}>
            <rect x="-40" y="-340" width="1080" height="498" fill="url(#wm-fall)" />
          </mask>
          {/* keeps only the outside of a stroke, so no lines cross */}
          <mask id="wm-out" maskUnits="userSpaceOnUse" {...area}>
            <rect {...area} fill="#fff" />
            <text {...text} fill="#000">
              LOGESH K
            </text>
          </mask>
          <clipPath id="wm-name">
            <text {...text}>LOGESH K</text>
          </clipPath>
        </defs>

        <text {...text} fill="none" stroke="#4b4780" strokeWidth="1.6">
          LOGESH K
        </text>
        {/* page colour over the inner half of the stroke, which leaves a
            clean outer edge even where a font's strokes overlap */}
        <text {...text} fill="#0a0a18">
          LOGESH K
        </text>
        <text {...text} fill="url(#wm-rim)">
          LOGESH K
        </text>
        <g clipPath="url(#wm-name)">
          <g mask="url(#wm-lit)">
            {ready && (
              <image href="/img/me/behind.webp" x="0" y="10" width="1000" height="160" />
            )}
          </g>
        </g>

        {/* him: once behind the letters, once through them */}
        <g mask="url(#wm-back)">{him}</g>
        <g clipPath="url(#wm-name)">{him}</g>

        <g mask="url(#wm-out)">
          <text
            {...text}
            className="wordmark-text wm-front"
            fill="none"
            stroke="#d9d3ff"
            strokeWidth="2.6"
            style={{ opacity: 0 }}
          >
            LOGESH K
          </text>
        </g>
      </svg>
    </button>
  );
}
