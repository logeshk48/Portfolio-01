"use client";

import { useEffect, useRef, useState } from "react";
import PaperPlane from "./PaperPlane";
import { EMAIL, INTENTS } from "@/lib/contact";

/**
 * A mail on a sheet of paper.
 *
 * Laid out the way a mail is: To, From, Subject, the message, the
 * name at the end. The four parts that are theirs to fill are marked
 * with highlighter, and the mark goes once a part is done, so what is
 * left to do is always the brightest thing on the page.
 *
 * Beside it, and separate from it, a small sheet folds into a plane as
 * the parts are filled. It only flies once Web3Forms has said yes, so
 * the picture never claims something that did not happen.
 *
 * Web3Forms needs no server route and no database. Without a key the
 * same mail opens in their mail app instead of failing silently. A
 * honeypot nobody can see catches most bots without a captcha.
 */

type State = "idle" | "sending" | "sent" | "error";

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
type Letter = Record<"name" | "intent" | "message" | "email", string>;
const EMPTY: Letter = { name: "", intent: "", message: "", email: "" };

/** how each subject reads on the Subject line */
const SAYS: Record<string, string> = {
  "Job opportunity": "I want to hire you",
  "Project via Let's Cook": "I need something built",
  Collaboration: "Let's build something together",
  "Something else": "Just saying hello",
};

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

export default function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [l, setL] = useState<Letter>(EMPTY);
  const name = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  // the Let's Cook section can start the letter for them
  useEffect(() => {
    const take = (e: Event) => {
      setState("idle");
      setL((was) => ({
        ...was,
        intent: "Project via Let's Cook",
        message: (e as CustomEvent<string>).detail,
      }));
      // after the sheet is back, if the last mail had just flown
      window.setTimeout(
        () => name.current?.focus({ preventScroll: true }),
        80
      );
    };
    window.addEventListener("brief", take);
    return () => window.removeEventListener("brief", take);
  }, []);

  const put =
    (k: keyof Letter) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const v = e.target.value;
      setL((was) => ({ ...was, [k]: v }));
      if (state === "error") setState("idle");
    };

  const left =
    Number(!isEmail(l.email)) +
    Number(!l.intent) +
    Number(!l.message.trim()) +
    Number(!l.name.trim());

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;

    if (!KEY) {
      const body = `Hi Logesh,

${l.message}

Thank you,
${l.name}
${l.email}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
        SAYS[l.intent]
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    // hold the space the form took, so the page does not jump when it goes
    box.current?.style.setProperty(
      "--tall",
      `${e.currentTarget.offsetHeight}px`
    );
    const data = new FormData(e.currentTarget);
    data.append("access_key", KEY);
    data.append("subject", "New message from your portfolio");
    setState("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      setState(json.success ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  const sent = state === "sent";

  return (
    <>
      <div id="contact-form" ref={box} className="mail">
        {sent ? (
          <div className="mail-sheet mail-sent" role="status">
            <p className="mail-big">It&apos;s on its way, {l.name.trim()}.</p>
            <p>
              I read every mail and usually reply within a few days. Look out for
              it at {l.email.trim()}.
            </p>
            <button
              type="button"
              onClick={() => {
                setL(EMPTY);
                setState("idle");
              }}
            >
              Write another mail
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mail-sheet">
            {/* honeypot: hidden from people, irresistible to bots */}
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden
            />

            <div className="mail-head">
              <p>
                <span>To</span>
                <b>Logesh K</b>
              </p>
              <label>
                <span>From</span>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={80}
                  autoComplete="email"
                  placeholder="Your email address"
                  value={l.email}
                  data-done={isEmail(l.email)}
                  onChange={put("email")}
                />
              </label>
              <label>
                <span>Subject</span>
                <select
                  name="intent"
                  required
                  value={l.intent}
                  data-done={!!l.intent}
                  onChange={put("intent")}
                >
                  <option value="" disabled>
                    Choose a subject
                  </option>
                  {INTENTS.map((i) => (
                    <option key={i} value={i}>
                      {SAYS[i] ?? i}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mail-body">
              <p>Hi Logesh,</p>
              <textarea
                name="message"
                required
                rows={3}
                aria-label="Your message"
                placeholder="Write your message here"
                value={l.message}
                data-done={!!l.message.trim()}
                onChange={put("message")}
              />
              <p>Thank you,</p>
              <input
                ref={name}
                name="name"
                type="text"
                required
                maxLength={40}
                autoComplete="name"
                aria-label="Your name"
                placeholder="Your name"
                value={l.name}
                data-done={!!l.name.trim()}
                onChange={put("name")}
              />
            </div>

            <div className="mail-go">
              <p aria-live="polite">
                {state === "error"
                  ? "That didn't go through. Please try again, or email me directly."
                  : left === 0
                    ? "Ready to send."
                    : `${left} highlighted ${left === 1 ? "part" : "parts"} left to fill`}
              </p>
              <button type="submit" disabled={state === "sending"}>
                {state === "sending" ? "Sending" : "Send mail"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="plane" data-ready={left === 0} data-gone={sent} aria-hidden>
        <PaperPlane folds={4 - left} />
      </div>
    </>
  );
}
