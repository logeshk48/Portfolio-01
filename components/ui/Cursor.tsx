"use client";

import { useEffect, useRef } from "react";
import { useCapability } from "@/lib/useCapability";

/**
 * Light that follows the pointer.
 *
 * The native cursor stays. Two soft layers trail it at different lags,
 * so fast movement smears them apart and settling pulls them back
 * together. Styling lives under .glow in globals.css.
 */
export default function Cursor() {
  const near = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);
  const { reducedMotion, ready } = useCapability();

  useEffect(() => {
    if (!ready || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const a = near.current;
    const b = far.current;
    if (!a || !b) return;

    const target = { x: 0, y: 0 };
    const pa = { x: 0, y: 0 };
    const pb = { x: 0, y: 0 };
    let frame = 0;
    let seen = false;

    const show = (on: boolean) => {
      a.dataset.on = String(on);
      b.dataset.on = String(on);
    };

    const tick = () => {
      pa.x += (target.x - pa.x) * 0.3;
      pa.y += (target.y - pa.y) * 0.3;
      pb.x += (target.x - pb.x) * 0.1;
      pb.y += (target.y - pb.y) * 0.1;
      a.style.transform = `translate3d(${pa.x}px, ${pa.y}px, 0)`;
      b.style.transform = `translate3d(${pb.x}px, ${pb.y}px, 0)`;

      // once both layers have caught up there is nothing left to draw
      const gap = Math.abs(target.x - pb.x) + Math.abs(target.y - pb.y);
      frame = gap > 0.3 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;

      if (!seen) {
        seen = true;
        Object.assign(pa, target);
        Object.assign(pb, target);
      }
      show(true);

      const el = e.target as HTMLElement | null;
      const hot = String(!!el?.closest?.("a, button, input, textarea, select"));
      a.dataset.hot = hot;
      b.dataset.hot = hot;

      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => show(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [ready, reducedMotion]);

  return (
    <div aria-hidden>
      <div ref={far} className="glow glow-far" />
      <div ref={near} className="glow glow-near" />
    </div>
  );
}
