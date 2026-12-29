"use client";

import { useEffect, useRef } from "react";
import { markPath } from "@/lib/marks";
import { STACK } from "@/lib/stack";

/**
 * skills.zip
 *
 * A glass folder hangs in the air after the hero. Scrolling unzips it:
 * the front tips open, the six skill cards rise out one after another
 * and lock into a straight grid, where they keep floating as one
 * sheet. The folder stays open below them.
 *
 * The folder is two flat layers, a back and a frosted front, and the
 * cards are drawn between them. Every layer gets its own transform
 * from one frame loop rather than living inside a shared 3D parent,
 * because backdrop blur stops working inside preserve-3d and the blur
 * is what makes the front look like glass.
 *
 * The scroll position is the only input. Scrolling back up puts every
 * card back in the folder.
 */

/** the grid the cards settle into, in the cards' own pixels */
const CARD = { w: 400, gap: 22 };
/** the top row holds less, so it stands shorter */
const ROWS = [214, 268];
const WIDE_H = ROWS[0] + ROWS[1] + CARD.gap;
/** clear of the floating menu */
const TOP = 90;

/** the order they leave in: outer cards first, so none cross */
const ORDER = [2, 0, 1, 3, 4, 5];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function SkillsFolder() {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const back = el.querySelector<HTMLElement>(".zip-back")!;
    const front = el.querySelector<HTMLElement>(".zip-front")!;
    const shade = el.querySelector<HTMLElement>(".zip-shade")!;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".zip-card"));

    el.dataset.live = "true";
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let frame = 0;

    // phones: two columns, and each row as tall as its longer card
    let rows = [0, 0, 0];
    const measure = () => {
      const inner = cards.map((c) => c.firstElementChild as HTMLElement);
      inner.forEach((c) => (c.style.height = ""));
      if (window.innerWidth >= 1024) return;
      rows = [0, 1, 2].map((r) =>
        Math.max(inner[r * 2].offsetHeight, inner[r * 2 + 1].offsetHeight)
      );
      inner.forEach((c, i) => (c.style.height = `${rows[i >> 1]}px`));
    };

    const draw = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tall = w < 1024;
      const total = el.offsetHeight - h;
      const p = clamp(-el.getBoundingClientRect().top / total);
      const t = now / 1000;

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      const open = ease(part(p, 0.08, 0.26));
      const away = ease(part(p, 0.34, 0.72));

      // the grid, sized to the screen so it always fits whole
      const cs = tall
        ? Math.min(1, (h - 150) / (rows[0] + rows[1] + rows[2] + 20))
        : Math.min(1.3, w / 1330, (h - 190) / WIDE_H);
      const gridH = tall
        ? (rows[0] + rows[1] + rows[2] + 20) * cs
        : WIDE_H * cs;
      const top = tall ? 78 : TOP;

      // the folder: hangs, leans to show its depth, then sinks until
      // only its open mouth shows under the grid
      const size = Math.min(w / (tall ? 590 : 1000), h / 760);
      const fs = size * mix(1.18, tall ? 1 : 1.05, away);
      const peek = Math.min(150, h - top - gridH - 28);
      const fx = mouse.x * 14;
      const fy =
        mix(h * 0.06, h / 2 - peek + 167 * fs, away) +
        Math.sin(t * 0.9) * mix(7, 3, away);
      const ry = mouse.x * 9 + mix(0, -13, open) * (1 - away);
      const rx = -mouse.y * 6;
      const base = `translate3d(${fx}px,${fy}px,0) scale(${fs}) perspective(1300px)`;

      back.style.transform = `${base} rotateX(${rx}deg) rotateY(${ry}deg)`;
      front.style.transform =
        `${base} rotateX(${rx - open * 34}deg) rotateY(${ry}deg)`;
      shade.style.transform =
        `translate3d(${fx}px,${h * (tall ? 0.46 : 0.43)}px,0) scale(${fs})`;

      cards.forEach((c, i) => {
        const s = ORDER[i] * 0.055;
        const rise = ease(part(p, 0.16 + s * 0.5, 0.36 + s * 0.8));
        const fly = ease(part(p, 0.34 + s, 0.6 + s));
        const fan = i - 2.5;

        // inside: a tight stack, only the tops showing
        const inX = fx + fan * 7 * fs;
        const inY = fy + (Math.abs(fan) * 5 - 22) * fs;
        const inS = tall ? fs * 1.9 : fs * 0.9;
        // risen: clear of the front, fanned like a hand of cards
        const upX = fx + fan * 46 * fs;
        const upY = fy + (Math.abs(fan) * 16 - 235) * fs;

        const cols = tall ? 2 : 3;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cw = tall ? c.offsetWidth + 10 : CARD.w + CARD.gap;
        const above = tall
          ? rows.slice(0, row).reduce((a, b) => a + b + 10, 0)
          : row * (ROWS[0] + CARD.gap);
        const high = tall ? rows[row] : ROWS[row];
        const outX = (col - (cols - 1) / 2) * cw * cs + mouse.x * 16;
        const outY = top - h / 2 + (above + high / 2) * cs + mouse.y * 12;

        // a slow wave through the grid: every card in a column moves
        // together, so the rows stay straight to the eye
        const bob = Math.sin(t * 0.9 + col * 0.7) * fly * (tall ? 2 : 5);

        const x = mix(mix(inX, upX, rise), outX, fly);
        // an arc rather than a straight line, so they are thrown, not slid
        const y =
          mix(mix(inY, upY, rise), outY, fly) -
          Math.sin(fly * Math.PI) * h * 0.07 +
          bob;
        const r = mix(mix(fan * 1.6, fan * 6, rise), 0, fly);
        const k = mix(inS, cs, fly);
        const tilt = Math.sin(fly * Math.PI) * (col - (cols - 1) / 2) * 34;

        c.style.transform =
          `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) ` +
          `rotate(${r.toFixed(2)}deg) perspective(900px) ` +
          `rotateY(${tilt.toFixed(2)}deg) scale(${k.toFixed(4)})`;
        c.style.zIndex = fly > 0.04 ? "5" : "2";
        c.dataset.out = String(fly > 0.92);
      });

      el.style.setProperty("--open", open.toFixed(3));
      el.style.setProperty("--away", away.toFixed(3));
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    measure();
    draw(0);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={scene} className="zip">
      <div className="zip-pin">
        <div className="zip-shade" aria-hidden />

        <div className="zip-layer zip-back" aria-hidden />

        <ul className="zip-cards">
          {STACK.map((g) => (
            <li key={g.label} className="zip-card">
              <div className="zip-card-in">
                <h3>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d={g.icon} />
                  </svg>
                  {g.label}
                </h3>
                <ul className="zip-chips">
                  {g.items.map((name) => {
                    const mark = markPath(name);
                    return (
                      <li key={name}>
                        {mark && (
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                            <path d={mark} />
                          </svg>
                        )}
                        {name}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className="zip-layer zip-front">
          <span className="zip-glass" aria-hidden />
          <svg className="zip-edge" viewBox="0 0 440 290" aria-hidden>
            <defs>
              <linearGradient id="zip-rim" x1="0" y1="0" x2="0.5" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                <stop offset="0.4" stopColor="#c9bfff" stopOpacity="0.45" />
                <stop offset="1" stopColor="#63e8ff" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path
              d="M1 30Q1 1 30 1H172Q187 1 197 12L214 31Q223 41 238 41H410Q439 41 439 70V260Q439 289 410 289H30Q1 289 1 260Z"
              fill="none"
              stroke="url(#zip-rim)"
              strokeWidth="2"
            />
          </svg>
          <h2 className="zip-name">skills.zip</h2>
          <p className="zip-meta" aria-hidden>
            Scroll to unzip
          </p>
        </div>
      </div>
    </div>
  );
}
