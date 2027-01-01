"use client";

import { useState } from "react";
import type { Kind, Trade } from "@/lib/letscook";

/**
 * The three things under the fire, for whichever business the visitor
 * named. All of them work. On the website the headline is the input:
 * they type their own name straight onto the page.
 */

interface Props {
  kind: Kind;
  name: string;
  typed: string;
  onName: (v: string) => void;
  t: Trade;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const rupees = (n: number) => `\u20B9${n.toLocaleString("en-IN")}`;

/* ── website ───────────────────────────────────── */
function Website({ name, typed, onName, t }: Props) {
  const [day, setDay] = useState("Tue");
  const [at, setAt] = useState(0);
  const pick = t.picks[at];
  const [booked, setBooked] = useState(false);

  return (
    <div className="site" data-t={t.id}>
      <div className="site-photo" />
      <p className="site-bar">
        <b>{name}</b>
        <span>Services</span>
        <span>Find us</span>
      </p>
      <div className="site-copy">
        <input
          className="site-name"
          style={{ "--n": Math.max(name.length, 7) } as React.CSSProperties}
          type="text"
          value={typed}
          maxLength={22}
          placeholder={t.sample}
          aria-label="Your business name"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onName(e.target.value)}
        />
        <p className="site-sub">
          {t.line}
          <span>{typed ? "" : "Click the name and type yours."}</span>
        </p>
      </div>

      <div className="book" aria-live="polite">
        {booked ? (
          <div className="book-done">
            <p className="book-big">See you {day}.</p>
            <p>
              {pick}, noted. On a real site this reaches the owner&apos;s
              phone.
            </p>
            <button type="button" onClick={() => setBooked(false)}>
              Change it
            </button>
          </div>
        ) : (
          <>
            <p className="book-h">{t.ask}</p>
            <div className="book-jobs">
              {t.picks.map((p, i) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={i === at}
                  onClick={() => setAt(i)}
                >
                  {p}
                </button>
              ))}
            </div>
            <p className="book-h">Pick a day</p>
            <div className="book-days">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={d === day}
                  onClick={() => setDay(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="book-go"
              onClick={() => setBooked(true)}
            >
              {t.verb} {day}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── app: two phones, one live order ───────────── */
function Phones({ name, t }: Props) {
  const [at, setAt] = useState(0);
  const card = t.cards[0];

  return (
    <div className="duo">
      <div className="duo-photo" />
      <div className="duo-side">
        <p className="duo-who">{t.staff}</p>
        <div className="ph ph-work">
          <p className="ph-top">{name}</p>
          <p className="ph-h">{card.what}</p>
          <p className="ph-s">{card.detail}</p>
          <div className="ph-acts">
            {t.steps.map((s, i) => (
              <button
                key={s}
                type="button"
                aria-pressed={i === at}
                onClick={() => setAt(i)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="duo-side">
        <p className="duo-who">The customer&apos;s phone</p>
        <div className="ph ph-own">
          <p className="ph-note" data-on={at === 2}>
            <b>{name}</b>
            {t.alert}
          </p>
          <p className="ph-top">{t.mine}</p>
          <p className="ph-h" aria-live="polite">
            {t.steps[at]}
          </p>
          <ol className="ph-steps">
            {t.steps.map((s, i) => (
              <li key={s} data-on={i <= at}>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ── dashboard ─────────────────────────────────── */
function Board({ name, t }: Props) {
  const [cards, setCards] = useState(t.cards);
  const total = cards
    .filter((c) => c.at === 2)
    .reduce((n, c) => n + c.price, 0);

  const move = (what: string) =>
    setCards((all) =>
      all.map((c) => (c.what === what ? { ...c, at: (c.at + 1) % 3 } : c))
    );

  return (
    <div className="board">
      <div className="board-top">
        <p className="board-name">{name}</p>
        <p className="board-total" aria-live="polite">
          <span>{t.total}</span>
          {rupees(total)}
        </p>
      </div>
      <div className="board-cols">
        {t.steps.map((s, i) => (
          <div key={s} className="board-col">
            <p className="board-h">
              {s} <span>{cards.filter((c) => c.at === i).length}</span>
            </p>
            {cards
              .filter((c) => c.at === i)
              .map((c) => (
                <button
                  key={c.what}
                  type="button"
                  className="job"
                  data-at={i}
                  onClick={() => move(c.what)}
                  aria-label={`${c.what}, ${c.detail}. Move to ${t.steps[(i + 1) % 3]}`}
                >
                  <b>{c.what}</b>
                  <span>{c.detail}</span>
                  <span>{rupees(c.price)}</span>
                </button>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Build(p: Props) {
  // the website keeps its state across businesses: the visitor may
  // still be typing in it when the business changes
  if (p.kind === "website") return <Website {...p} />;
  if (p.kind === "app") return <Phones key={p.t.id} {...p} />;
  return <Board key={p.t.id} {...p} />;
}
