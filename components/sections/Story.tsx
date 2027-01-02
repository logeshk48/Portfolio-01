"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { CHAPTERS } from "@/lib/about";

/**
 * From circuits to code, as one camera move.
 *
 * It opens on a workshop with an old television. The scroll flies the
 * camera into the tube until the picture is the whole screen, runs the
 * four chapters one after another while the year rolls behind them, and
 * pulls back out at the end.
 *
 * Two layers make the move. The room is a photograph with a hole where
 * the tube is, scaled about that hole. The film sits behind it, always
 * the size of the window, scaled down to fill the hole. When the hole is
 * larger than the window the film is at full size and the room is gone.
 *
 * Everything is a function of the scroll, so it runs backwards too. One
 * handler writes transforms, and nothing re-renders.
 */

/** lengths in window heights: the way in, one chapter, the way out */
const IN = 1.35;
const EACH = 1.2;
const OUT = 1;
const N = CHAPTERS.length;
const TOTAL = IN + EACH * N + OUT;

/** the hole in the photograph, as parts of its width and height */
const HOLE = { x: 0.502, y: 0.5, w: 0.402, h: 0.417 };
const RATIO = 2402 / 1792;
/** the set is a little right of the hole, so it starts shifted to centre */
const SHIFT = -0.073;

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** the counter for a place in the chapters, 0 to N */
function yearAt(c: number) {
  const i = clamp(Math.floor(c), 0, N - 1);
  const u = c - i;
  const [from, to] = CHAPTERS[i].years;
  const next = CHAPTERS[i + 1]?.years[0];
  if (next !== undefined && u > 0.84) return mix(to, next, smooth((u - 0.84) / 0.16));
  // each digit settles before the next one comes
  const v = mix(from, to, clamp(u / 0.84));
  return Math.floor(v) + smooth(((v % 1) - 0.25) / 0.5);
}

export default function Story() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const one = <T extends HTMLElement>(q: string) => el.querySelector<T>(q)!;
    const all = (q: string) => [...el.querySelectorAll<HTMLElement>(q)];
    const room = one(".st-room");
    const film = one(".st-film");
    const card = one(".st-card");
    const noise = one(".st-noise");
    const shade = one(".st-shade");
    const year = one(".st-year");
    const reel = one(".st-reel");
    const nav = one(".st-nav");
    const dial = one(".st-dial");
    const pics = all(".st-pic");
    const texts = all(".st-text");
    const bars = all(".st-nav i");

    let frame = 0;
    let visible = false;
    let last = -1;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (!visible) return;
      const vw = el.clientWidth;
      const vh = window.innerHeight;
      // one unit of the story: a window height, or less on a phone
      const unit = (el.offsetHeight - vh) / TOTAL;
      const y = clamp(-el.getBoundingClientRect().top / unit, 0, TOTAL);
      const key = y + vw * 10 + vh * 1e5;
      if (key === last) return;
      last = key;

      // ── the camera
      const go = smooth((y - 0.12) / (IN - 0.2));
      const back = smooth((y - IN - EACH * N + 0.08) / (OUT - 0.18));
      const t = go * (1 - back);
      const w = Math.min(1.36 * vh, 1.34 * vw);
      const hw = w * HOLE.w;
      const hh = (w / RATIO) * HOLE.h;
      const full = Math.max(vw / hw, vh / hh) * 1.16;
      const s = Math.exp(Math.log(full) * t);
      const dx = SHIFT * w * (1 - t) * (1 - t);

      room.style.width = `${w}px`;
      room.style.transform = `translate3d(${(-HOLE.x * w + dx).toFixed(1)}px, ${((-HOLE.y * w) / RATIO).toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      room.style.visibility = t > 0.995 ? "hidden" : "visible";

      const k = Math.min(1, Math.max((hw * s) / vw, (hh * s) / vh) * 1.04);
      const cx = Math.max(0, (vw - (hw * s * 1.05) / k) / 2);
      const cy = Math.max(0, (vh - (hh * s * 1.05) / k) / 2);
      film.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0) scale(${k.toFixed(4)})`;
      film.style.clipPath = k < 1 ? `inset(${cy.toFixed(1)}px ${cx.toFixed(1)}px)` : "none";

      // ── what is on
      const c = clamp((y - IN) / EACH, 0, N);
      const i = Math.min(N - 1, Math.floor(c));
      const on = y > IN * 0.52;
      card.style.opacity = on ? "0" : "1";
      card.style.fontSize = `${(Math.min(vw, (hw * s) / k) * 0.108).toFixed(1)}px`;
      pics.forEach((p, n) => {
        const show = on && n === i;
        p.style.visibility = show ? "visible" : "hidden";
        if (show) p.style.transform = `scale(${(1.03 + 0.11 * (c - i)).toFixed(4)})`;
      });
      el.style.setProperty("--glow", CHAPTERS[i].glow);

      // static covers every cut, and moves with the scroll
      const cut = Math.min(
        Math.abs(y - IN * 0.52) / 0.06,
        ...[1, 2, 3].map((n) => Math.abs(c - n) / 0.035)
      );
      noise.style.opacity = on || cut < 1 ? (cut < 1 ? "1" : "0") : "0.16";
      noise.style.backgroundPosition = `${Math.round(y * 9700) % 360}px ${Math.round(y * 6100) % 270}px`;

      // ── the words
      const inside = smooth((y - IN + 0.22) / 0.3) * (1 - smooth(back * 3));
      shade.style.opacity = inside.toFixed(3);
      year.style.opacity = inside.toFixed(3);
      nav.style.opacity = inside.toFixed(3);
      nav.style.visibility = inside > 0.1 ? "visible" : "hidden";
      const v = yearAt(Math.min(c, N - 0.001));
      reel.style.transform = `translate3d(0, ${(-v * 0.86).toFixed(4)}em, 0)`;
      dial.style.rotate = `${(v * 30).toFixed(1)}deg`;
      texts.forEach((a, n) => {
        const u = c - n;
        const inn = n === 0 ? inside : smooth((u - 0.03) / 0.15);
        const out = n === N - 1 ? 1 - inside : smooth((u - 0.82) / 0.13);
        const o = inn * (1 - out);
        a.style.opacity = o.toFixed(3);
        a.style.visibility = o > 0.01 ? "visible" : "hidden";
        a.style.transform = `translate3d(0, ${((1 - inn) * 46 - out * 46).toFixed(1)}px, 0)`;
      });
      bars.forEach((b, n) => (b.style.transform = `scaleX(${clamp(c - n).toFixed(3)})`));
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  const jump = (i: number) => {
    const el = root.current;
    if (!el) return;
    const unit = (el.offsetHeight - window.innerHeight) / TOTAL;
    const y =
      el.getBoundingClientRect().top +
      window.scrollY +
      (IN + EACH * (i + 0.42)) * unit;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.5 });
    else window.scrollTo({ top: y });
  };

  return (
    <div ref={root} className="st" style={{ "--len": TOTAL } as React.CSSProperties}>
      <div className="st-pin">
        <h2 className="sr-only">From circuits to code</h2>

        <div className="st-film" aria-hidden>
          {CHAPTERS.map((c) => (
            <div key={c.name} className="st-pic">
              <Image src={c.picture} alt="" fill sizes="(max-aspect-ratio: 1) 170vh, 110vw" />
            </div>
          ))}
          <div className="st-noise" />
          <div className="st-card">
            <span>From circuits</span>
            <span>to code</span>
          </div>
          <div className="st-tube" />
          <div className="st-shade" />
        </div>

        <div className="st-room" aria-hidden>
          <Image
            src="/img/tv/room-faded.webp"
            alt=""
            width={2200}
            height={1641}
            sizes="(max-aspect-ratio: 1) 140vw, 136vh"
          />
          <div className="st-light" />
          <Image className="st-dial" src="/img/tv/dial.webp" alt="" width={184} height={184} />
        </div>

        <div className="st-over">
          <div className="st-year" aria-hidden>
            202
            <span className="st-window">
              <span className="st-reel">
                {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          </div>
          <div className="st-texts">
            {CHAPTERS.map((c) => (
              <article key={c.name} className="st-text">
                <h3>{c.title}</h3>
                <p>{c.body}</p>
                <small>{c.where}</small>
              </article>
            ))}
          </div>
        </div>

        <div className="st-nav">
          {CHAPTERS.map((c, i) => (
            <button key={c.name} type="button" onClick={() => jump(i)}>
              <span>
                <i />
              </span>
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
