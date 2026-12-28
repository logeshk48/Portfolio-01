"use client";

import { useEffect, useRef } from "react";
import { INTERESTS } from "@/lib/stack";

/**
 * What I want to build, as things you can pick up.
 *
 * Every interest is a ball. They drop in when the section arrives,
 * pile up, and can be pushed with the cursor or grabbed and thrown.
 *
 * Circles are the only shape where collision is one distance check, so
 * the whole simulation fits here without a physics library. It stops
 * itself once everything has come to rest.
 *
 * Under reduced motion, or without JavaScript, it is a plain list of
 * round tags.
 */

interface Ball {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  va: number;
}

const GRAVITY = 2300;
const BOUNCE = 0.42;

export default function BallPit() {
  const pit = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = pit.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.dataset.live = "true";
    let w = 0;
    let h = 0;
    let frame = 0;
    let last = 0;
    let quiet = 0;
    let started = false;
    let held: Ball | null = null;
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0, near: false };

    const balls: Ball[] = Array.from(el.children).map((c) => ({
      el: c as HTMLElement,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 0,
      a: 0,
      va: 0,
    }));

    /** balls share out about half the floor, so they always fit */
    const measure = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      const unit = Math.sqrt((w * h * 0.46) / (balls.length * Math.PI));
      balls.forEach((b) => {
        const long = (b.el.textContent ?? "").length;
        const k = 0.82 + Math.min(0.42, long * 0.018);
        b.r = Math.min(unit * k, 150);
        b.el.style.width = b.el.style.height = `${b.r * 2}px`;
        b.el.style.fontSize = `${Math.max(12, b.r * 0.235)}px`;
        b.x = Math.min(w - b.r, Math.max(b.r, b.x));
        b.y = Math.min(h - b.r, b.y);
      });
    };

    const place = () => {
      for (const b of balls) {
        b.el.style.transform =
          `translate3d(${(b.x - b.r).toFixed(2)}px,` +
          `${(b.y - b.r).toFixed(2)}px,0) rotate(${b.a.toFixed(3)}rad)`;
      }
    };

    const step = (dt: number) => {
      for (const b of balls) {
        if (b !== held) {
          b.vy += GRAVITY * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }
        // rolling turns the label, a spring brings it back to level
        b.va += (b.vx / b.r - b.va) * 0.06 - b.a * 0.55;
        b.va *= 0.94;
        b.a += b.va * dt;

        if (b.x < b.r) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * BOUNCE;
        } else if (b.x > w - b.r) {
          b.x = w - b.r;
          b.vx = -Math.abs(b.vx) * BOUNCE;
        }
        if (b.y > h - b.r) {
          b.y = h - b.r;
          b.vy = b.vy > 60 ? -b.vy * BOUNCE : 0;
          b.vx *= 0.985;
        }
      }

      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const p = balls[i];
          const q = balls[j];
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const min = p.r + q.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min) continue;

          const d = Math.sqrt(d2) || 0.01;
          const nx = dx / d;
          const ny = dy / d;
          const mp = p === held ? 0 : 1 / (p.r * p.r);
          const mq = q === held ? 0 : 1 / (q.r * q.r);
          const sum = mp + mq;
          if (!sum) continue;

          const push = ((min - d) * 0.8) / sum;
          p.x -= nx * push * mp;
          p.y -= ny * push * mp;
          q.x += nx * push * mq;
          q.y += ny * push * mq;

          const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (rel > 0) continue;
          const bounce = rel < -90 ? BOUNCE : 0;
          const imp = (-(1 + bounce) * rel) / sum;
          p.vx -= imp * mp * nx;
          p.vy -= imp * mp * ny;
          q.vx += imp * mq * nx;
          q.vy += imp * mq * ny;
        }
      }

      // the pile above can press a ball into the floor; the floor wins
      for (const b of balls) {
        b.x = Math.min(w - b.r, Math.max(b.r, b.x));
        b.y = Math.min(h - b.r, b.y);
      }

      // a moving cursor shoves whatever it runs into
      if (mouse.near && !held) {
        for (const b of balls) {
          const dx = b.x - mouse.x;
          const dy = b.y - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d > b.r + 14) continue;
          b.vx += (dx / d) * 26 + mouse.vx * 0.05;
          b.vy += (dy / d) * 26 + mouse.vy * 0.05;
        }
      }
      mouse.vx *= 0.9;
      mouse.vy *= 0.9;
    };

    const loop = (now: number) => {
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      for (let i = 0; i < 4; i++) step(dt / 4);
      place();

      const speed = balls.reduce(
        (m, b) => Math.max(m, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.a) * 400),
        0
      );
      quiet = speed < 34 && !held ? quiet + 1 : 0;
      frame = quiet < 40 ? requestAnimationFrame(loop) : 0;
    };

    const wake = () => {
      quiet = 0;
      if (!frame && started) {
        last = 0;
        frame = requestAnimationFrame(loop);
      }
    };

    const point = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const dt = Math.max(8, e.timeStamp - mouse.t);
      mouse.vx = ((x - mouse.x) / dt) * 1000;
      mouse.vy = ((y - mouse.y) / dt) * 1000;
      mouse.x = x;
      mouse.y = y;
      mouse.t = e.timeStamp;
    };

    const onMove = (e: PointerEvent) => {
      const entering = !mouse.near;
      point(e);
      if (entering) mouse.vx = mouse.vy = 0;
      mouse.near = e.pointerType === "mouse";
      if (held) {
        const cap = (n: number) => Math.max(-2400, Math.min(2400, n));
        held.x = Math.min(w - held.r, Math.max(held.r, mouse.x));
        held.y = Math.min(h - held.r, mouse.y);
        held.vx = cap(mouse.vx);
        held.vy = cap(mouse.vy);
        wake();
      } else if (
        mouse.near &&
        balls.some((b) => Math.hypot(b.x - mouse.x, b.y - mouse.y) < b.r + 14)
      ) {
        wake();
      }
    };

    const onDown = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest("li");
      const b = balls.find((n) => n.el === t);
      if (!b) return;
      point(e);
      mouse.vx = mouse.vy = 0;
      held = b;
      b.vx = b.vy = 0;
      el.setPointerCapture(e.pointerId);
      el.dataset.held = "true";
      wake();
    };

    const onUp = () => {
      held = null;
      delete el.dataset.held;
      wake();
    };
    const onLeave = () => {
      if (!held) mouse.near = false;
    };

    const start = () => {
      started = true;
      measure();
      balls.forEach((b, i) => {
        b.x = b.r + ((i * 0.618034) % 1) * Math.max(1, w - b.r * 2);
        b.y = -b.r - i * b.r * 0.9;
        b.vx = (i % 2 ? -1 : 1) * 70;
        b.a = (i % 2 ? -1 : 1) * 0.5;
      });
      place();
      wake();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (started) wake();
          else start();
        } else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);

    const ro = new ResizeObserver(() => {
      if (!started) return;
      measure();
      place();
      wake();
    });
    ro.observe(el);

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="pit">
      <h3 className="pit-title">
        What I want
        <br />
        to build
      </h3>
      <ul ref={pit} className="pit-floor">
        {INTERESTS.map((x) => (
          <li key={x} className="ball">
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
