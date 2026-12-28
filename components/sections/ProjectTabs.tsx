"use client";

import { useId, useRef, useState } from "react";
import type { Project } from "@/lib/work";

/**
 * What it does, why it exists, what was hard. One at a time, so each
 * project says one thing on arrival instead of everything at once.
 * All three panels share a grid cell, so switching never moves the
 * buttons underneath.
 */
const TABS = ["What it does", "The problem", "The hard part"] as const;

export default function ProjectTabs({ project }: { project: Project }) {
  const [on, setOn] = useState(0);
  const id = useId();
  const row = useRef<HTMLDivElement>(null);

  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (on + step + TABS.length) % TABS.length;
    setOn(next);
    row.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <div className="ptabs">
      <div ref={row} role="tablist" className="ptabs-row" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`${id}-t${i}`}
            aria-controls={`${id}-p${i}`}
            aria-selected={i === on}
            tabIndex={i === on ? 0 : -1}
            className="ptab"
            onClick={() => setOn(i)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="ptabs-body">
        {TABS.map((t, i) => (
          <div
            key={t}
            role="tabpanel"
            id={`${id}-p${i}`}
            aria-labelledby={`${id}-t${i}`}
            className="ptab-panel"
            data-on={i === on}
            inert={i !== on}
          >
            {i === 0 ? (
              <ul>
                {project.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            ) : (
              <p>{i === 1 ? project.problem : project.hard}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
