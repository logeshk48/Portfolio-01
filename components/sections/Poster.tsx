"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Project } from "@/lib/work";
import Handset from "./Handset";
import ProjectTabs from "./ProjectTabs";

/**
 * One project as a poster you can use.
 *
 * Every poster has the same places: words on the left, the phone, then
 * the cutout, on a sheet of cut paper. The deck writes --e as the poster arrives, and the pointer
 * writes --mx and --my, so the layers part a little as either one moves.
 * The long story is on a sheet of paper behind one button.
 */
export default function Poster({ project: p, sheet }: { project: Project; sheet: "violet" | "ice" }) {
  const [front, setFront] = useState(0);
  const [story, setStory] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  const close = () => {
    setStory(false);
    opener.current?.focus({ preventScroll: true });
  };

  return (
    <article
      data-card
      data-sheet={sheet}
      data-story={story}
      className="poster-card"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && story) close();
      }}
    >
      <div className="poster-head" inert={story}>
        <p className="poster-kind">
          {p.kind}. {p.status === "Shipped" ? `Shipped in ${p.year}` : "Still building it"}.
        </p>
        <h3 className="poster-word" aria-label={p.name}>
          <span aria-hidden>{p.word}</span>
        </h3>
      </div>

      <div className="poster-stage">
        <div className="poster-cut" aria-hidden>
          <Image
            src={p.cut.src}
            alt=""
            width={p.cut.w}
            height={p.cut.h}
            sizes="(max-width: 1023px) 60vw, 38vw"
          />
        </div>
        <Handset name={p.name} shots={p.shots} front={front} onGo={setFront} />
      </div>

      <div className="poster-copy" inert={story}>
        <p className="poster-summary">{p.summary}</p>

        <div className="poster-screens" role="group" aria-label={`${p.name} screens`}>
          {p.shots.map((s, i) => (
            <button key={s.src} type="button" aria-pressed={i === front} onClick={() => setFront(i)}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="poster-acts">
          {p.links?.live && (
            <a className="cutbtn" href={p.links.live} target="_blank" rel="noreferrer">
              Open the app
            </a>
          )}
          <button
            ref={opener}
            type="button"
            className={p.links?.live ? "inklink" : "cutbtn"}
            aria-expanded={story}
            onClick={() => setStory(true)}
          >
            How I built it
          </button>
          {p.links?.repo && (
            <a className="inklink" href={p.links.repo} target="_blank" rel="noreferrer">
              Code
            </a>
          )}
        </div>
      </div>

      {story && (
        <div className="poster-sheet">
          <header>
            <h4>How I built {p.name}</h4>
            <button type="button" autoFocus aria-label="Close" onClick={close}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </header>
          <ProjectTabs project={p} />
          <p className="poster-stack">
            <b>Made with</b> {p.stack.join(", ")}
          </p>
        </div>
      )}
    </article>
  );
}
