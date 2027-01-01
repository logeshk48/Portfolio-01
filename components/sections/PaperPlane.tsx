"use client";

import { useEffect, useRef } from "react";

/**
 * A small sheet beside the mail that folds into a plane, one fold for
 * every part of the mail that is filled in. Drawn from three polygons.
 *
 * All three are moved by one clock. Left to CSS, each piece animates
 * on its own and a corner can come away from the page for a frame;
 * here a fold line is always the same line for the paper and the flap.
 */

type Shape = { body: number[]; a: number[]; b: number[] };

// its own colour of paper, so it is never mistaken for the mail and
// still shows when it flies across it
const LIGHT = [222, 214, 254];
const LILAC = [193, 182, 247];
const SHADE = [168, 153, 240];

// points run: top left fold, top right fold, right, left
const SHAPES: Shape[] = [
  {
    // one corner already turned down: it wants to be folded
    body: [27, 2, 87, 2, 87, 2, 87, 98, 13, 98, 13, 16],
    a: [27, 2, 13, 16, 27, 16],
    b: [87, 2, 87, 2, 87, 2, 87, 2],
  },
  {
    body: [50, 2, 87, 2, 87, 2, 87, 98, 13, 98, 13, 39],
    a: [50, 2, 13, 39, 50, 39],
    b: [87, 2, 87, 2, 87, 2, 87, 2],
  },
  {
    body: [50, 2, 50, 2, 87, 39, 87, 98, 13, 98, 13, 39],
    a: [50, 2, 13, 39, 50, 39],
    b: [50, 2, 87, 39, 50, 39, 50, 39],
  },
  {
    body: [50, 2, 50, 2, 74, 98, 74, 98, 26, 98, 26, 98],
    a: [50, 2, 26, 98, 49.7, 98],
    b: [50, 2, 74, 98, 50.3, 98, 50.3, 98],
  },
  {
    body: [98, 8, 98, 8, 68, 92, 68, 92, 52, 62, 52, 62],
    a: [98, 8, 2, 42, 41, 55],
    b: [98, 8, 41, 55, 46, 88, 52, 62],
  },
];
const FLAT = [LILAC, LIGHT, SHADE];
const MADE = [[176, 162, 243], LIGHT, [106, 72, 242]];

const FOLD = 420; // ms for one fold

const mix = (p: number[], q: number[], f: number) =>
  p.map((v, i) => v + (q[i] - v) * f);
const points = (v: number[]) =>
  v.reduce((s, n, i) => s + n.toFixed(2) + (i % 2 ? " " : ","), "");

export default function PaperPlane({ folds }: { folds: number }) {
  const body = useRef<SVGPolygonElement>(null);
  const a = useRef<SVGPolygonElement>(null);
  const b = useRef<SVGPolygonElement>(null);
  const at = useRef(0); // where the folding has got to, 0 to 4

  useEffect(() => {
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const last = SHAPES.length - 1;
    let before = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      // walk towards the wanted fold, forwards or back
      const step = quick ? last : Math.max(0, now - before) / FOLD;
      before = now;
      const gap = folds - at.current;
      at.current += Math.sign(gap) * Math.min(Math.abs(gap), step);

      const i = Math.min(last, Math.floor(at.current));
      const x = at.current - i;
      const f = x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2;
      const from = SHAPES[i];
      const to = SHAPES[Math.min(last, i + 1)];
      // the plane turns to show its other side on the last fold
      const turn = i >= last ? 1 : i === last - 1 ? f : 0;
      const parts = [
        [body.current, from.body, to.body],
        [a.current, from.a, to.a],
        [b.current, from.b, to.b],
      ] as const;
      parts.forEach(([el, p, q], k) => {
        el?.setAttribute("points", points(mix(p, q, f)));
        el?.setAttribute(
          "fill",
          `rgb(${mix(FLAT[k], MADE[k], turn).map(Math.round).join(" ")})`
        );
      });
      if (at.current !== folds) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [folds]);

  return (
    <svg viewBox="0 0 100 100">
      <polygon ref={body} points={points(SHAPES[0].body)} fill="#c1b6f7" />
      <polygon ref={b} />
      <polygon ref={a} points={points(SHAPES[0].a)} fill="#ded6fe" />
    </svg>
  );
}
