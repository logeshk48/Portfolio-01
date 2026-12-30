"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * One small working demo per idea, in the order of lib/ideas.ts.
 *
 * Everything here runs in the browser: there is no model and no server
 * behind it. The document search, the JSON fixer and the sentence reader
 * really do what they say. The agent follows a written example.
 */

/* ── AI Agents ── */

const GOALS = [
  {
    goal: "Book dinner for Friday",
    steps: [
      ["Calendar", "7 pm is taken. 8 pm is free."],
      ["Maps", "Three places nearby have a table at 8."],
      ["Messages", "Your friend is vegetarian, so one is out."],
    ],
    ask: "Book the 8 pm table for two?",
    yes: "Booked, and added to your calendar.",
  },
  {
    goal: "Chase my unpaid invoice",
    steps: [
      ["Invoices", "Number 104 is nine days late."],
      ["Email", "The last reminder went out a week ago."],
      ["Writer", "A short, polite reminder is ready."],
    ],
    ask: "Send the reminder now?",
    yes: "Sent. I'll check again in three days.",
  },
];

function Agent() {
  const [goal, setGoal] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState<"yes" | "no" | null>(null);
  const job = goal === null ? null : GOALS[goal];
  const done = job ? at > job.steps.length : false;

  useEffect(() => {
    if (!job || done) return;
    const t = setTimeout(() => setAt((n) => n + 1), at ? 950 : 450);
    return () => clearTimeout(t);
  }, [job, done, at]);

  return (
    <div className="demo">
      <div className="chips" role="group" aria-label="Pick a goal">
        {GOALS.map((g, i) => (
          <button
            key={g.goal}
            type="button"
            aria-pressed={goal === i}
            onClick={() => {
              setGoal(i);
              setAt(0);
              setSaid(null);
            }}
          >
            {g.goal}
          </button>
        ))}
      </div>
      <ol className="agent" aria-live="polite">
        {!job && <li className="quiet">Pick a goal and watch it work.</li>}
        {job?.steps.slice(0, at).map(([app, text]) => (
          <li key={app}>
            <b>{app}</b>
            <span>{text}</span>
          </li>
        ))}
        {job && !done && <li className="busy">Working</li>}
      </ol>
      {job && done && (
        <div className="ask" aria-live="polite">
          {said === null ? (
            <>
              <p>{job.ask}</p>
              <button type="button" className="solid" onClick={() => setSaid("yes")}>
                Yes, do it
              </button>
              <button type="button" className="plain" onClick={() => setSaid("no")}>
                No
              </button>
            </>
          ) : (
            <p>{said === "yes" ? job.yes : "Okay. Nothing was done without you."}</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ── SaaS ── */

const SHOPS = ["Gym", "School", "Salon"];
const FEATURES = ["Payments", "Reminders", "Reports"];

function Saas() {
  const [on, setOn] = useState<string[]>([]);
  return (
    <div className="demo">
      <div className="chips" role="group" aria-label="Features to build">
        {FEATURES.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={on.includes(f)}
            onClick={() => setOn(on.includes(f) ? on.filter((x) => x !== f) : [...on, f])}
          >
            {on.includes(f) ? f : `Build ${f.toLowerCase()}`}
          </button>
        ))}
      </div>
      <div className="shops">
        {SHOPS.map((s) => (
          <div key={s} className="shop">
            <b>{s}</b>
            <span>Customers</span>
            <span>Bookings</span>
            {on.map((f) => (
              <span key={f} className="new">
                {f}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="said" aria-live="polite">
        {on.length
          ? `Built ${on.length} time${on.length > 1 ? "s" : ""}. Delivered ${on.length * SHOPS.length} times.`
          : "Three customers, one app. Build something for them."}
      </p>
    </div>
  );
}

/* ── Automation ── */

const BILLS = 12;

function Automation() {
  const [filed, setFiled] = useState<boolean[]>(() => Array(BILLS).fill(false));
  const [byHand, setByHand] = useState(0);
  const [auto, setAuto] = useState(false);
  const left = filed.filter((f) => !f).length;

  useEffect(() => {
    if (!auto || !left) return;
    const t = setTimeout(() => setFiled((f) => f.map((x, i) => x || i === f.indexOf(false))), 80);
    return () => clearTimeout(t);
  }, [auto, left]);

  return (
    <div className="demo">
      <div className="bills">
        {filed.map((f, i) => (
          <button
            key={i}
            type="button"
            disabled={f || auto}
            data-filed={f}
            aria-label={`Invoice ${101 + i}${f ? ", filed" : ""}`}
            onClick={() => {
              setFiled(filed.map((x, k) => x || k === i));
              setByHand(byHand + 1);
            }}
          >
            {101 + i}
          </button>
        ))}
      </div>
      <div className="line">
        <p className="said" aria-live="polite">
          {left === 0
            ? auto
              ? `You filed ${byHand}. The machine filed ${BILLS - byHand}, in about a second.`
              : "All done by hand. Now imagine that every single day."
            : byHand
              ? `${byHand} filed by hand, ${left} to go.`
              : "Tap an invoice to file it."}
        </p>
        {left === 0 ? (
          <button
            type="button"
            className="plain"
            onClick={() => {
              setFiled(Array(BILLS).fill(false));
              setByHand(0);
              setAuto(false);
            }}
          >
            Start again
          </button>
        ) : (
          <button type="button" className="solid" disabled={auto} onClick={() => setAuto(true)}>
            Automate the rest
          </button>
        )}
      </div>
    </div>
  );
}

/* ── RAG ── */

const DOC = [
  "The café opens at 8 am and closes at 10 pm. On Sundays it closes at 6 pm.",
  "Refunds are given within 7 days if the customer still has the bill.",
  "Staff get 18 days of paid leave a year. Ask your manager two weeks before.",
  "Oat milk and almond milk are free. Extra coffee shots cost 40 rupees.",
  "If the coffee machine stops, switch it off for five minutes, then call Arun.",
];
/** words that mean the same thing as one in the document */
const SAME: Record<string, string> = {
  refund: "refunds", money: "refunds", return: "refunds", receipt: "bill",
  holiday: "leave", holidays: "leave", vacation: "leave", off: "leave",
  open: "opens", opening: "opens", close: "closes", closing: "closes", time: "opens", hours: "opens", sunday: "sundays",
  broken: "stops", broke: "stops", breaks: "stops", working: "stops", price: "cost", shot: "shots", vegan: "oat",
};
const SKIP = new Set("a an and the is are was i we you my your it its to of on in at if for do does did can how what when which who much many get have has with be there any me then not after from still up long late early".split(" "));
const words = (s: string) =>
  (s.toLowerCase().match(/[a-zé0-9]+/g) ?? []).filter((w) => !SKIP.has(w)).map((w) => SAME[w] ?? w);

function search(q: string) {
  const ask = [...new Set(words(q))];
  let best = -1;
  let top = 0;
  DOC.forEach((line, i) => {
    const has = new Set(words(line));
    // a word that is rare in the document counts for more
    const score = ask.reduce(
      (n, w) => n + (has.has(w) ? 1 / DOC.filter((d) => words(d).includes(w)).length : 0),
      0
    );
    if (score > top) [best, top] = [i, score];
  });
  return best;
}

const ASKS = ["Can I get a refund?", "Coffee machine broke", "Sunday closing time"];

function Rag() {
  const [q, setQ] = useState("");
  const [asked, setAsked] = useState("");
  const hit = asked ? search(asked) : -1;
  return (
    <div className="demo">
      <form
        className="line"
        onSubmit={(e) => {
          e.preventDefault();
          setAsked(q.trim());
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask the café handbook"
          aria-label="Your question"
          maxLength={90}
        />
        <button type="submit" className="solid">
          Find it
        </button>
      </form>
      <div className="chips">
        {ASKS.map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={asked === a}
            onClick={() => {
              setQ(a);
              setAsked(a);
            }}
          >
            {a}
          </button>
        ))}
      </div>
      <div className="doc" data-asked={hit >= 0}>
        {DOC.map((d, i) => (
          <p key={d}>{i === hit ? <mark key={asked}>{d}</mark> : d}</p>
        ))}
      </div>
      <p className="said" aria-live="polite">
        {!asked
          ? "Five lines from a sample handbook."
          : hit < 0
            ? "That isn't in the document, so it says so instead of guessing."
            : `Answered from line ${hit + 1}.`}
      </p>
    </div>
  );
}

/* ── Developer Tools ── */

const MESSY = `{name: 'Logesh', role: "developer",
 likes: ['code', 'coffee',],
 'shipping': True,}`;

function fix(src: string): { out: string; note: string } {
  const pretty = (v: unknown) => JSON.stringify(v, null, 2);
  try {
    return { out: pretty(JSON.parse(src)), note: "Nothing was broken. It is just tidier now." };
  } catch {
    // not valid yet, so repair it below
  }
  const did: string[] = [];
  // strings are lifted out first, so a repair never touches what's inside one
  const kept: string[] = [];
  let s = src.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (m) => {
    if (m[0] === "'") {
      if (!did.includes("quotes")) did.push("quotes");
      m = `"${m.slice(1, -1).replace(/\\'/g, "'").replace(/(^|[^\\])"/g, '$1\\"')}"`;
    }
    kept.push(m);
    return `\u0001${kept.length - 1}\u0001`;
  });
  const run = (re: RegExp, to: string, name: string) => {
    const next = s.replace(re, to);
    if (next !== s) did.push(name);
    s = next;
  };
  run(/([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g, '$1"$2"$3', "bare names");
  run(/,(\s*[}\]])/g, "$1", "extra commas");
  run(/\bTrue\b/g, "true", "True");
  run(/\bFalse\b/g, "false", "False");
  run(/\b(None|undefined)\b/g, "null", "empty values");
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => kept[Number(i)]);
  try {
    return { out: pretty(JSON.parse(s)), note: `Fixed: ${did.join(", ")}.` };
  } catch {
    return { out: src, note: "Still broken. Check for a missing bracket, comma or colon." };
  }
}

function Tools() {
  const [src, setSrc] = useState(MESSY);
  const [note, setNote] = useState("This one is broken in four ways.");
  return (
    <div className="demo">
      <textarea
        className="code"
        value={src}
        spellCheck={false}
        aria-label="JSON"
        data-lenis-prevent
        onChange={(e) => {
          setSrc(e.target.value);
          setNote("Ready when you are.");
        }}
      />
      <div className="line">
        <p className="said" aria-live="polite">
          {note}
        </p>
        <button
          type="button"
          className="plain"
          onClick={() => {
            setSrc(MESSY);
            setNote("This one is broken in four ways.");
          }}
        >
          Reset
        </button>
        <button
          type="button"
          className="solid"
          onClick={() => {
            const r = fix(src);
            setSrc(r.out);
            setNote(r.note);
          }}
        >
          Fix it
        </button>
      </div>
    </div>
  );
}

/* ── MVP ── */

const BUDGET = 14;
const PARTS: [string, number][] = [
  ["Order food", 5],
  ["Sign up", 2],
  ["Payments", 4],
  ["Live tracking", 6],
  ["Reviews", 3],
  ["Loyalty points", 5],
  ["Dark mode", 2],
  ["Chat support", 5],
];

function Mvp() {
  const [cut, setCut] = useState<string[]>([]);
  const days = PARTS.reduce((n, [name, d]) => n + (cut.includes(name) ? 0 : d), 0);
  const fits = days <= BUDGET;
  return (
    <div className="demo">
      <div className="gauge" data-fits={fits}>
        <span style={{ width: `${Math.min(100, (days / 32) * 100)}%` }} />
        <i style={{ left: `${(BUDGET / 32) * 100}%` }} />
      </div>
      <div className="parts">
        {PARTS.map(([name, d], i) => (
          <button
            key={name}
            type="button"
            aria-pressed={!cut.includes(name)}
            disabled={i === 0}
            onClick={() => setCut(cut.includes(name) ? cut.filter((c) => c !== name) : [...cut, name])}
          >
            {name}
            <small>{i === 0 ? "5 days, must have" : `${d} days`}</small>
          </button>
        ))}
      </div>
      <p className="said" aria-live="polite">
        {fits
          ? `${days} days. That ships. Add the rest when real users ask for it.`
          : `${days} days of work, ${BUDGET} days to do it. Tap what can wait.`}
      </p>
    </div>
  );
}

/* ── Product Building ── */

function Screen({ done }: { done?: boolean }) {
  return (
    <div className={done ? "ui ui-done" : "ui"} aria-hidden>
      <div className="ui-top">
        <b>{done ? "Good evening" : "greeting"}</b>
        <i />
      </div>
      <div className="ui-hero">
        <b>{done ? "Dinner in 20 minutes" : "big offer here"}</b>
        <span>{done ? "Order now" : "button"}</span>
      </div>
      <div className="ui-row">
        {(done ? ["Dosa", "Biryani", "Coffee"] : ["photo", "photo", "photo"]).map((t, i) => (
          <div key={i}>
            <i />
            {t}
          </div>
        ))}
      </div>
    </div>
  );
}

function Building() {
  const [at, setAt] = useState(28);
  return (
    <div className="demo">
      <div className="wipe" style={{ "--at": `${at}%` } as React.CSSProperties}>
        <Screen />
        <div className="wipe-over">
          <Screen done />
        </div>
        <span className="wipe-bar" aria-hidden />
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          aria-label="From sketch to finished"
          onChange={(e) => setAt(Number(e.target.value))}
        />
      </div>
      <p className="said" aria-live="polite">
        {at > 92 ? "Finished. Same idea, now it's real." : at < 8 ? "Just a sketch on paper." : "Drag the line."}
      </p>
    </div>
  );
}

/* ── AI Products ── */

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function read(text: string) {
  let rest = ` ${text} `;
  const take = (re: RegExp) => {
    const m = rest.match(re);
    if (m) rest = rest.replace(m[0], " ");
    return m;
  };
  const clock = take(/\s(?:at|by)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?=\s)/i) ?? take(/\s(\d{1,2})(?::(\d{2}))?\s*(am|pm)(?=\s)/i);
  const day = take(new RegExp(`\\s(?:on\\s+|next\\s+)?(today|tonight|tomorrow|${DAYS.join("|")})(?=\\s)`, "i"));
  const money = take(/\s(?:for\s+)?(?:rs\.?\s*|₹\s*)?(\d[\d,]*)(?:\s*(?:rs|rupees))?(?=\s)/i);
  const who = take(/\swith\s+([A-Za-z]+(?:\s+and\s+[A-Za-z]+)?)(?=\s)/i);
  let when = "";
  if (day) {
    const d = new Date();
    const w = day[1].toLowerCase();
    if (w === "tomorrow") d.setDate(d.getDate() + 1);
    else if (DAYS.includes(w)) d.setDate(d.getDate() + ((DAYS.indexOf(w) - d.getDay() + 7) % 7 || 7));
    when = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  }
  if (clock) {
    const h = Number(clock[1]);
    // "lunch at 1" is the afternoon
    const half = clock[3]?.toLowerCase() ?? (h >= 8 && h < 12 ? "am" : "pm");
    when = `${when} ${h}${clock[2] ? `:${clock[2]}` : ""} ${half}`.trim();
  }
  const what = rest.replace(/\s+/g, " ").trim().replace(/^(paid|spent|had|have)\s+/i, "").replace(/\s+(for|on|at)$/i, "");
  return {
    What: what ? what[0].toUpperCase() + what.slice(1) : "",
    Who: who?.[1] ?? "",
    When: when,
    Amount: money ? `₹${Number(money[1].replace(/,/g, "")).toLocaleString("en-IN")}` : "",
  };
}

const SAYS = ["Lunch 250 with Ravi tomorrow at 1", "Cricket on Sunday at 7am", "Paid 1200 for groceries today"];

function Products() {
  const [text, setText] = useState(SAYS[0]);
  return (
    <div className="demo">
      <input
        className="big"
        value={text}
        maxLength={80}
        aria-label="Write something"
        placeholder="Write anything"
        onChange={(e) => setText(e.target.value)}
      />
      <dl className="fields" aria-live="polite">
        {Object.entries(read(text)).map(([k, v]) => (
          <div key={k} data-on={!!v}>
            <dt>{k}</dt>
            <dd>{v || "Not said"}</dd>
          </div>
        ))}
      </dl>
      <div className="chips">
        {SAYS.slice(1).map((s) => (
          <button key={s} type="button" aria-pressed={text === s} onClick={() => setText(s)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Startups ── */

const CLIMB = ["Idea", "Team", "First version", "First user", "Launch"];

function Startups() {
  const [up, setUp] = useState(0);
  const [won, setWon] = useState(false);
  const holding = useRef(false);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let h = 0;
    const loop = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      const next = Math.min(1, Math.max(0, h + (holding.current ? dt / 2.8 : -dt / 1.1)));
      if (next !== h) {
        h = next;
        setUp(h);
      }
      if (h >= 1) {
        setWon(true);
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    if (!won) frame = requestAnimationFrame(loop);
    const off = () => (holding.current = false);
    window.addEventListener("pointerup", off);
    window.addEventListener("pointercancel", off);
    window.addEventListener("blur", off);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointerup", off);
      window.removeEventListener("pointercancel", off);
      window.removeEventListener("blur", off);
    };
  }, [won]);

  const at = Math.min(CLIMB.length - 1, Math.floor(up * CLIMB.length));
  return (
    <div className="demo">
      <div className="sky" data-won={won} style={{ "--up": up } as React.CSSProperties}>
        <ol>
          {CLIMB.map((c, i) => (
            <li key={c} data-on={up > 0 && i <= at}>
              {c}
            </li>
          ))}
        </ol>
        <Image src="/img/covers/shuttle.webp" alt="" width={168} height={480} />
      </div>
      <div className="line">
        <p className="said" aria-live="polite">
          {won ? "Launched. Nobody lets go halfway." : up > 0 ? CLIMB[at] : "Zero. Everyone starts here."}
        </p>
        {won ? (
          <button
            type="button"
            className="plain"
            onClick={() => {
              setUp(0);
              setWon(false);
            }}
          >
            Again
          </button>
        ) : (
          <button
            type="button"
            className="solid hold"
            onPointerDown={() => (holding.current = true)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                holding.current = true;
              }
            }}
            onKeyUp={() => (holding.current = false)}
            onBlur={() => (holding.current = false)}
            onContextMenu={(e) => e.preventDefault()}
          >
            Hold to build
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Ideas Into Products ── */

const INKS = [
  ["#ff4fb0", "#19c8ff"],
  ["#2436ff", "#ff5a1f"],
  ["#ffd000", "#f0142f"],
  ["#00d66b", "#6d2bff"],
];

function Ideas({ talk }: { talk: (text?: string) => void }) {
  const [text, setText] = useState("");
  const [ink, setInk] = useState(0);
  const show = text.trim() || "Your idea goes here";
  return (
    <div className="demo">
      <div
        className="poster"
        style={{ "--p": INKS[ink][0], "--q": INKS[ink][1] } as React.CSSProperties}
        data-long={show.length > 28}
      >
        <p>{show}</p>
      </div>
      <input
        value={text}
        maxLength={60}
        aria-label="Your idea"
        placeholder="An app that..."
        onChange={(e) => setText(e.target.value)}
      />
      <div className="line">
        <div className="inks" role="group" aria-label="Poster colours">
          {INKS.map(([a, b], i) => (
            <button
              key={a}
              type="button"
              aria-label={`Colours ${i + 1}`}
              aria-pressed={i === ink}
              style={{ background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)` }}
              onClick={() => setInk(i)}
            />
          ))}
        </div>
        <button type="button" className="solid" disabled={!text.trim()} onClick={() => talk(`My idea: ${text.trim()}`)}>
          Send me this idea
        </button>
      </div>
    </div>
  );
}

const ALL = [Agent, Saas, Automation, Rag, Tools, Mvp, Building, Products, Startups];

export default function Demo({ which, talk }: { which: number; talk: (text?: string) => void }) {
  const One = ALL[which];
  return One ? <One /> : <Ideas talk={talk} />;
}
