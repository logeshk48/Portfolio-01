"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Build } from "./CookBuilds";
import CookFire, { type Fire } from "./CookFire";
import {
  guess,
  KINDS,
  LETSCOOK,
  SERVICES,
  source,
  TRADES,
  type Kind,
  type TradeId,
} from "@/lib/letscook";

/**
 * Burn the code, find the product.
 *
 * One full screen. A sheet of code covers it and the visitor burns it
 * away by moving over it; the finished, working site is what was
 * underneath. Picking another business or another kind of build lays a
 * fresh sheet that burns from wherever they clicked.
 *
 * The stage is pinned for a while so scrolling past also burns it:
 * nobody leaves without seeing what is there.
 */

const tradeOf = (id: TradeId) => TRADES.find((t) => t.id === id)!;

export default function LetsCook() {
  const scene = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fire = useRef<Fire>(null);
  const pause = useRef(0);

  const [kind, setKind] = useState<Kind>("website");
  const [trade, setTrade] = useState<TradeId>("shop");
  const [typed, setTyped] = useState("");
  const [covered, setCovered] = useState(false);
  const [opened, setOpened] = useState(false);

  const t = tradeOf(trade);
  const name = typed.trim() || t.sample;

  const cover = useCallback(() => setCovered(true), []);
  const clear = useCallback(() => {
    setCovered(false);
    setOpened(true);
  }, []);

  /* scrolling feeds the fire; arriving strikes the first match */
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    let queued = 0;
    let struck = false;
    const read = () => {
      queued = 0;
      const top = el.getBoundingClientRect().top;
      const vh = window.innerHeight;
      if (!struck && top < vh * 0.3 && top > -vh * 2) {
        struck = true;
        fire.current?.hint();
      }
      fire.current?.feed((-top / (el.offsetHeight - vh) - 0.12) / 0.5);
    };
    const on = () => {
      if (!queued) queued = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", on);
    };
  }, []);

  /* the photo leans a little towards the pointer */
  const lean = (e: React.PointerEvent) => {
    const el = stage.current;
    if (!el || e.pointerType !== "mouse") return;
    el.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
    el.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };

  const relight = (k: Kind, id: TradeId, who: string, x: number, y: number) => {
    const to = tradeOf(id);
    fire.current?.relight(
      {
        word: [
          (k === kind ? to.label : KINDS.find((o) => o.id === k)!.label)
            .toUpperCase(),
        ],
        code: source(k, who || to.sample, to),
      },
      x,
      y
    );
  };

  /* wait for a pause in the typing, so the fire never lands on a
     half-written name */
  const rename = (v: string) => {
    setTyped(v);
    window.clearTimeout(pause.current);
    const g = guess(v);
    if (!g || g === trade) return;
    pause.current = window.setTimeout(() => {
      setTrade(g);
      relight(kind, g, v, window.innerWidth * 0.3, window.innerHeight * 0.6);
    }, 650);
  };
  useEffect(() => () => window.clearTimeout(pause.current), []);

  /* keyboard clicks have no position: burn from the button itself */
  const spot = (e: React.MouseEvent<HTMLElement>): [number, number] => {
    if (e.clientX || e.clientY) return [e.clientX, e.clientY];
    const b = e.currentTarget.getBoundingClientRect();
    return [b.left + b.width / 2, b.top];
  };

  /* hand the brief to the contact form and go there */
  const send = () => {
    const what = KINDS.find((k) => k.id === kind)!.ask;
    const who = typed.trim();
    window.dispatchEvent(
      new CustomEvent("brief", {
        detail: `It's ${what} for ${who || "my business"}. `,
      })
    );
    const to = document.getElementById("contact-form");
    if (!to) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(to, { duration: 1.4, offset: -110 });
    } else to.scrollIntoView();
  };

  const look = {
    "--photo": `url(/img/cook/${t.id}.webp)`,
    "--acc": t.accent,
  } as React.CSSProperties;

  return (
    <section id="letscook" className="lc">
      <h2 className="sr-only">Let&apos;s Cook</h2>

      <div ref={scene} className="lc-scene">
        <div className="lc-pin" style={look} data-covered={covered}>
          <div
            ref={stage}
            className="lc-stage"
            onPointerMove={lean}
            inert={covered && !opened}
          >
            <Build
              kind={kind}
              name={name}
              typed={typed}
              onName={rename}
              t={t}
            />
          </div>

          <div className="lc-bar" inert={covered && !opened}>
            <div className="lc-trades" role="group" aria-label="Kind of business">
              {TRADES.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={x.id === trade}
                  onClick={(e) => {
                    if (x.id === trade) return;
                    setTrade(x.id);
                    relight(kind, x.id, typed, ...spot(e));
                  }}
                >
                  {x.label}
                </button>
              ))}
            </div>
            <div className="lc-kinds" role="group" aria-label="What to build">
              {KINDS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={k.id === kind}
                  onClick={(e) => {
                    if (k.id === kind) return;
                    setKind(k.id);
                    relight(k.id, trade, typed, ...spot(e));
                  }}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <button type="button" className="lc-send" onClick={send}>
              I want this for real
            </button>
          </div>

          <CookFire
            ref={fire}
            sheet={{ word: ["LET'S", "COOK"], code: source("website", t.sample, t) }}
            onCover={cover}
            onClear={clear}
          />

          <div className="lc-say" data-on={covered && !opened}>
            <p>
              Let&apos;s Cook is how my team and I freelance, alongside my
              full-time work.
            </p>
            <p className="lc-do">
              <span className="lc-mouse">Move your mouse to burn the code. Click to burn it all.</span>
              <span className="lc-touch">Rub the screen to burn the code. Tap to burn it all.</span>
            </p>
          </div>
        </div>
      </div>

      <div className="lc-info">
        <div className="lc-about">
          <h3>What we can build for you</h3>
          <p>
            Let&apos;s Cook is how my team and I freelance, alongside my
            full-time work. We work with {LETSCOOK.audience}.
          </p>
          <Link href={LETSCOOK.url} target="_blank" rel="noreferrer">
            See letscooktech.com
          </Link>
        </div>
        <dl className="lc-list">
          {SERVICES.map((x) => (
            <div key={x.title}>
              <dt>{x.title}</dt>
              <dd>
                {x.blurb}
                <span>{x.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
