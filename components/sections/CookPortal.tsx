"use client";

import { useEffect, useRef } from "react";

/**
 * Through the O.
 *
 * The word COOK stands on the dark page with one hole cut clean
 * through it. Scrolling flies the camera into that hole until the
 * colour on the other side is the whole screen, and that colour is
 * the background of the section that follows. There is no cut.
 *
 * What waits on the far side is Let's Cook's own look: flame orange,
 * sticker lettering, the slogan running past in rows behind it.
 *
 * The camera is the SVG viewBox, so the edge of the letter is redrawn
 * sharp at every size instead of being a scaled-up bitmap. The letters
 * are drawn as strokes, not set in a font, because the hole has to be
 * in exactly the right place before any font has loaded.
 */

/** the ink blot, a circle with eight uneven lobes */
const SPLAT =
  "M121.6 56.0L120.6 58.7L118.0 61.2L114.2 63.3L109.7 65.0L105.4 66.4" +
  "L101.8 67.6L99.5 68.9L102.5 72.1L102.3 74.4L102.6 76.9L103.0 79.8L" +
  "103.3 82.8L103.1 85.7L102.2 88.4L100.5 90.5L98.0 91.9L94.9 92.7L91" +
  ".5 92.9L87.9 92.6L84.6 92.3L81.6 92.0L78.9 92.2L74.4 88.0L73.0 90." +
  "2L71.9 93.8L70.5 98.2L68.7 102.7L66.2 106.7L63.3 109.3L60.0 110.3L" +
  "56.7 109.3L53.8 106.7L51.3 102.7L49.5 98.2L48.1 93.8L47.0 90.2L45." +
  "6 88.0L41.5 91.4L38.8 91.4L35.7 91.9L32.1 92.6L28.4 93.1L24.6 93.2" +
  "L21.4 92.6L18.8 91.1L17.1 88.9L16.3 86.1L16.4 83.0L17.1 79.7L17.9 " +
  "76.7L18.5 74.0L18.4 71.8L19.5 69.2L17.3 67.8L14.1 66.5L10.2 65.0L6" +
  ".2 63.3L2.7 61.1L0.3 58.7L-0.5 56.0L0.3 53.3L2.7 50.9L6.2 48.7L10." +
  "2 47.0L14.1 45.5L17.3 44.2L19.5 42.8L16.5 39.5L16.9 37.3L17.0 34.8" +
  "L16.9 32.2L17.0 29.4L17.5 26.7L18.5 24.2L20.3 22.2L22.7 20.7L25.6 " +
  "19.8L28.7 19.4L32.0 19.3L35.2 19.3L38.1 19.3L40.6 18.9L45.2 23.2L4" +
  "6.7 21.1L48.0 17.8L49.5 13.7L51.4 9.6L53.8 6.0L56.8 3.5L60.0 2.6L6" +
  "3.2 3.5L66.2 6.0L68.6 9.6L70.5 13.7L72.0 17.8L73.3 21.1L74.8 23.2L" +
  "78.1 21.4L80.8 21.3L84.0 20.5L87.8 19.5L91.8 18.7L95.8 18.3L99.3 1" +
  "8.8L102.0 20.2L103.7 22.5L104.2 25.5L103.8 28.9L102.8 32.3L101.6 3" +
  "5.5L100.7 38.3L100.6 40.6L99.5 43.1L101.8 44.4L105.4 45.6L109.7 47" +
  ".0L114.2 48.7L118.0 50.8L120.6 53.3Z";

const ROW = "Let's Cook \u2022 Build beyond ideas \u2022 ".repeat(3);

const O = { x: 625, y: 0, hole: 79 };
const MID = { x: 490, y: -34 };

export default function CookPortal() {
  const scene = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = scene.current;
    const s = svg.current;
    if (!el || !s) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const draw = () => {
      const pin = s.clientHeight / s.clientWidth;
      const total = el.offsetHeight - window.innerHeight;
      const raw = total > 0 ? -el.getBoundingClientRect().top / total : 0;
      const q = still ? 0 : Math.min(1, Math.max(0, raw));

      // widest view: the word with a margin. closest: the hole is
      // comfortably bigger than the corners of the screen
      const far = 980 / 0.86;
      const near = (O.hole * 2 * 0.9) / Math.hypot(1, pin);

      // hold a moment, fly, arrive a little early
      const t = Math.min(1, Math.max(0, (q - 0.1) / 0.74));
      const w = far * Math.pow(near / far, t * t * (3 - 2 * t));

      // zooming about a fixed point keeps the O still while the rest
      // of the word streams past it
      const k = (w - near) / (far - near);
      const cx = O.x + (MID.x - O.x) * k;
      const cy = O.y + (MID.y - O.y) * k;
      const h = w * pin;
      s.setAttribute(
        "viewBox",
        `${(cx - w / 2).toFixed(3)} ${(cy - h / 2).toFixed(3)} ` +
          `${w.toFixed(3)} ${h.toFixed(3)}`
      );
      s.style.visibility = t >= 1 ? "hidden" : "visible";
      el.style.setProperty("--q", q.toFixed(4));
      const px = s.clientWidth / w;
      el.style.setProperty("--ox", `${((O.x - cx) * px).toFixed(1)}px`);
      el.style.setProperty("--oy", `${((O.y - cy) * px).toFixed(1)}px`);
    };

    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };

    draw();
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={scene} className="portal" aria-hidden>
      <div className="portal-pin">
        <div className="portal-rows">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <p key={i}>{ROW}</p>
          ))}
        </div>

        <div className="portal-line">
          <span className="sticker">Build</span>
          <span className="sticker">beyond</span>
          <span className="sticker">ideas.</span>
          <svg viewBox="0 0 120 112" className="splat">
            <path d={SPLAT} fill="#0b1a2e" />
            <text x="60" y="53">Software</text>
            <text x="60" y="70">kitchen</text>
          </svg>
        </div>

        <svg
          ref={svg}
          className="portal-svg"
          viewBox="-80 -320 1140 640"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <clipPath id="cook-k">
              <rect x="760" y="-125" width="260" height="250" />
            </clipPath>
          </defs>

          {/* the page, with one hole in it */}
          <path
            fillRule="evenodd"
            fill="#0a0a18"
            d={
              "M-4000 -4000H5000V4000H-4000Z" +
              `M${O.x - O.hole} 0a${O.hole} ${O.hole} 0 1 0 ${O.hole * 2} 0` +
              `a${O.hole} ${O.hole} 0 1 0 ${-O.hole * 2} 0Z`
            }
          />

          <g fill="none" stroke="#f2f1fa" strokeWidth="46">
            <path d="M200.8 -68.3A102 102 0 1 0 200.8 68.3" />
            <circle cx="360" cy="0" r="102" />
            <circle cx={O.x} cy="0" r="102" />
            <g clipPath="url(#cook-k)">
              <path d="M796 -130V130M800 40L985 -145M866 -26L992 145" />
            </g>
          </g>

          <text x="0" y="-168" className="portal-lets">
            Let&apos;s
          </text>
        </svg>
      </div>
    </div>
  );
}
