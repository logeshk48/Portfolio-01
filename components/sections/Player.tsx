"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Demo from "@/components/sections/Demos";
import { IDEAS } from "@/lib/ideas";

/**
 * What I want to build, on a player.
 *
 * Glass cards stand in a curve around the reader with the playing one
 * in front, and the room takes its colour from that card's cover. It
 * plays through the list by itself; dragging, clicking a card, the
 * arrow keys and the bar all move the same single number.
 *
 * That number, `pos`, is a spring. Cards read their place from it every
 * frame, so a drag, a skip and the autoplay all move the same way and
 * can interrupt each other.
 *
 * Opening the front card swaps the row for that idea's demo: the cover
 * travels to the left and the paper with the demo slides out from
 * behind it. The bar keeps working, so next and previous move from demo
 * to demo.
 */

const N = IDEAS.length;
/** seconds each one plays */
const LENGTH = 6;

const wrap = (i: number) => ((i % N) + N) % N;
/** shortest way round the ring from a to b */
const near = (d: number) => d - N * Math.round(d / N);

const ICON = {
  back: "M11.5 6.2v11.6L3 12Zm9.5 0v11.6L12.5 12Z",
  next: "M3 6.2v11.6l8.5-5.8Zm9.5 0v11.6L21 12Z",
  play: "M7 4.6v14.8L19.5 12Z",
  pause: "M6.5 5h4v14h-4Zm7 0h4v14h-4Z",
};

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function Player() {
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const target = useRef(0);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [list, setList] = useState(false);
  const isPlaying = useRef(true);
  const time = useRef(0);
  const [open, setOpen] = useState(false);
  const art = useRef<HTMLDivElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  /** where the front cover was when it was opened */
  const from = useRef<DOMRect | null>(null);
  const resume = useRef(false);

  const go = useCallback((to: number) => {
    target.current = to;
    time.current = 0;
    setNow(wrap(to));
  }, []);

  const step = useCallback((d: number) => go(Math.round(target.current) + d), [go]);

  const play = useCallback((on: boolean) => {
    isPlaying.current = on;
    setPlaying(on);
  }, []);

  const show = () => {
    from.current =
      deck.current?.querySelectorAll(".cover img")[now]?.getBoundingClientRect() ?? null;
    resume.current = isPlaying.current;
    play(false);
    setList(false);
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
    if (resume.current) play(true);
    requestAnimationFrame(() =>
      deck.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus({ preventScroll: true })
    );
  };

  // the cover travels from the row to its place beside the demo
  useEffect(() => {
    if (!open) return;
    shut.current?.focus({ preventScroll: true });
    const a = from.current;
    const el = art.current;
    if (!a || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = el.getBoundingClientRect();
    if (!b.width) return;
    // it is already on screen in the row, so it has nothing to fade in from
    el.querySelector("img")?.getAnimations().forEach((x) => x.finish());
    el.animate(
      [
        {
          transformOrigin: "0 0",
          transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }, [open]);

  useEffect(() => {
    const el = root.current;
    const box = deck.current;
    if (!el || !box) return;

    const cards = Array.from(box.querySelectorAll<HTMLElement>(".cover"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) isPlaying.current = false;

    let pos = 0;
    let speed = 0;
    let frame = 0;
    let last = 0;
    const drag = { on: false, x: 0, from: 0, moved: 0, v: 0, t: 0 };

    const place = () => {
      const w = cards[0].offsetWidth;
      cards.forEach((c, i) => {
        const d = near(i - pos);
        const a = Math.abs(d);
        const s = Math.sign(d);
        // spacing tightens and the turn eases off further out, which is
        // what bends a row into a curve
        const x = s * w * (0.7 * Math.min(1, a) + 0.4 * Math.max(0, Math.min(1, a - 1)) + 0.26 * Math.max(0, a - 2));
        const turn = -s * (30 * Math.min(1, a) + 8 * Math.min(1, Math.max(0, a - 1)));
        const k = 1 - 0.17 * Math.min(1, a) - 0.12 * Math.max(0, Math.min(1.6, a - 1));
        c.style.transform =
          `translate3d(${x.toFixed(2)}px,0,0) perspective(900px) ` +
          `rotateY(${turn.toFixed(2)}deg) scale(${k.toFixed(4)})`;
        c.style.zIndex = String(100 - Math.round(a * 10));
        c.style.opacity = String(Math.min(1, Math.max(0, 3.1 - a)));
        c.style.visibility = a > 3.1 ? "hidden" : "visible";
      });
    };

    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      const dt = last ? Math.min(0.04, (t - last) / 1000) : 0.016;
      last = t;

      if (!drag.on) {
        if (still) pos = target.current;
        else {
          // critically damped: quick, and it never wobbles past
          const f = (target.current - pos) * 95 - speed * 19.5;
          speed += f * dt;
          pos += speed * dt;
        }
      }
      place();

      if (isPlaying.current && !drag.on) {
        time.current += dt;
        if (time.current >= LENGTH) step(1);
      }
      if (bar.current) {
        bar.current.style.transform = `scaleX(${Math.min(1, time.current / LENGTH)})`;
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      Object.assign(drag, { on: true, x: e.clientX, from: pos, moved: 0, v: 0, t: e.timeStamp });
    };
    const onMove = (e: PointerEvent) => {
      if (!drag.on) return;
      const w = cards[0].offsetWidth * 0.7;
      const next = drag.from - (e.clientX - drag.x) / w;
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.v = ((next - pos) / dt) * 1000;
      drag.t = e.timeStamp;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x));
      if (drag.moved > 6) {
        box.dataset.drag = "true";
        if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId);
        pos = next;
      }
    };
    const onUp = () => {
      if (!drag.on) return;
      drag.on = false;
      delete box.dataset.drag;
      if (drag.moved <= 6) return;
      speed = Math.max(-9, Math.min(9, drag.v));
      go(Math.round(pos + speed * 0.14));
    };

    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(frame);
        last = 0;
        if (e.isIntersecting) frame = requestAnimationFrame(loop);
      },
      { threshold: 0.2 }
    );

    place();
    io.observe(el);
    box.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("resize", place);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      box.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", place);
    };
  }, [go, step]);

  /** take the idea that is playing to the contact form */
  const talk = (text = `I'd like to talk about: ${IDEAS[now].title}`) => {
    const box = document.querySelector<HTMLTextAreaElement>(
      '#contact textarea[name="message"]'
    );
    // never write over something the visitor typed in the form themselves
    if (box && (!box.value || box.value === box.dataset.filled)) {
      box.value = text;
      box.dataset.filled = text;
      box.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const to = document.getElementById("contact");
    if (!to) return;
    if (window.__lenis) window.__lenis.scrollTo(to, { duration: 1.6 });
    else to.scrollIntoView();
  };

  const idea = IDEAS[now];

  return (
    <section
      ref={root}
      className="player"
      aria-label="What I want to build"
      data-open={open || undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (list) setList(false);
          else if (open) hide();
          return;
        }
        // arrows belong to the field while someone is using one
        if ((e.target as HTMLElement).closest("input, textarea")) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      {/* the room, lit by the cover */}
      <div className="player-room" aria-hidden>
        {IDEAS.map((d, i) => (
          <Image key={d.room} src={d.room} alt="" width={96} height={96} sizes="96px" data-on={i === now} />
        ))}
      </div>

      <div className="player-head">
        <h2 className="player-title">What I want to build</h2>
        <p>{open ? "A small demo. It runs in your browser." : "Every card opens. Try one yourself."}</p>
      </div>

      {open && (
        <div
          className="try"
          style={{ "--a": idea.ink[0], "--b": idea.ink[1] } as React.CSSProperties}
        >
          <div ref={art} className="try-art">
            <Image key={idea.cover} src={idea.cover} alt="" width={640} height={640} sizes="(max-width: 1023px) 64px, 420px" />
          </div>
          <div className="try-paper">
            <header>
              <div>
                <h3>{idea.title}</h3>
                <p>{idea.how}</p>
              </div>
              <button ref={shut} type="button" className="try-shut" aria-label="Close the demo" onClick={hide}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </header>
            <Demo key={now} which={now} talk={talk} />
          </div>
        </div>
      )}

      <div ref={deck} className="covers" inert={open}>
        {IDEAS.map((d, i) => (
          <button
            key={d.title}
            type="button"
            className="cover"
            tabIndex={i === now ? 0 : -1}
            aria-current={i === now ? "true" : undefined}
            onClick={() => {
              const by = near(i - target.current);
              if (by) go(Math.round(target.current + by));
              else show();
            }}
          >
            <Image src={d.cover} alt="" width={640} height={640} sizes="(max-width: 767px) 62vw, 380px" draggable={false} />
            <span className="cover-try">Try it!</span>
            <span className="cover-name">{d.title}</span>
            <span className="cover-line">{d.line}</span>
          </button>
        ))}
      </div>

      <div className="dock">
        {list && (
          <ul className="dock-list" data-lenis-prevent>
            {IDEAS.map((d, i) => (
              <li key={d.title}>
                <button
                  type="button"
                  aria-current={i === now ? "true" : undefined}
                  onClick={() => {
                    go(Math.round(target.current + near(i - target.current)));
                    setList(false);
                  }}
                >
                  <Image src={d.cover} alt="" width={40} height={40} sizes="40px" />
                  <span>
                    {d.title}
                    <small>{d.line}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="dock-keys">
          <button type="button" aria-label="Previous" onClick={() => step(-1)}>
            <Glyph d={ICON.back} />
          </button>
          <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => {
              // playing on would pull a demo away from whoever is using it,
              // so play closes the demo first
              if (open) {
                resume.current = true;
                hide();
              } else play(!playing);
            }}>
            <Glyph d={playing ? ICON.pause : ICON.play} />
          </button>
          <button type="button" aria-label="Next" onClick={() => step(1)}>
            <Glyph d={ICON.next} />
          </button>
        </div>

        <div className="dock-now">
          <Image key={idea.cover} src={idea.cover} alt="" width={96} height={96} sizes="48px" />
          <p>
            {idea.title}
            <small>{idea.line}</small>
          </p>
          <span className="dock-wave" data-on={playing} aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="dock-time" aria-hidden>
            <span ref={bar} />
          </span>
        </div>

        {!open && (
          <button type="button" className="dock-try" aria-label={`Try ${idea.title}`} onClick={show}>
            Try it
          </button>
        )}

        <div className="dock-keys dock-more">
          <button type="button" aria-label={`Message me about ${idea.title}`} onClick={() => talk()}>
            <svg viewBox="0 0 24 24" className="line" aria-hidden>
              <path d="M5.5 4h13A2.5 2.5 0 0 1 21 6.500v8a2.500 2.500 0 0 1-2.500 2.500H12l-4.500 3.800V17h-2A2.500 2.500 0 0 1 3 14.500v-8A2.500 2.500 0 0 1 5.500 4ZM8 9h8M8 12.500h5" />
            </svg>
          </button>
          <button type="button" aria-label="Show the list" aria-expanded={list} onClick={() => setList(!list)}>
            <svg viewBox="0 0 24 24" className="line" aria-hidden>
              <path d="M9 6.500h12M9 12h12M9 17.500h12M4 6.500h.01M4 12h.01M4 17.500h.01" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
