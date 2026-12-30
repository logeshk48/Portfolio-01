"use client";

import Image from "next/image";
import { useState } from "react";
import type { Shot } from "@/lib/work";

/**
 * A phone whose menu works.
 *
 * The screens are captures of the real app. The places that can be
 * tapped sit exactly over that app's own buttons, and tapping anywhere
 * else lights them up, so nobody is left guessing. Keyboard and screen
 * reader users get the same screens from the named buttons beside it.
 */
export default function Handset({
  name,
  shots,
  front,
  onGo,
}: {
  name: string;
  shots: Shot[];
  front: number;
  onGo: (i: number) => void;
}) {
  const [used, setUsed] = useState(false);
  /** counts the misses, so the glow restarts every time */
  const [hint, setHint] = useState(0);

  return (
    <div className="handset">
      {!used && (
        <span className="handset-tag" aria-hidden>
          Tap the menu!
        </span>
      )}
      <div className="handset-body" onClick={() => setHint(hint + 1)}>
        <div className="handset-screen">
          {shots.map((s, i) => (
            <Image
              key={s.src}
              src={s.src}
              alt={i === front ? `${name}, ${s.label.toLowerCase()}` : ""}
              width={640}
              height={1385}
              sizes="(max-width: 1023px) 62vw, 360px"
              draggable={false}
              data-on={i === front}
              style={{ "--at": i - front } as React.CSSProperties}
            />
          ))}
          {shots[front].spots.map(([to, x, y, w, h]) => (
            <button
              // a new key restarts the glow
              key={`${front}-${to}-${hint}`}
              type="button"
              className="tapspot"
              tabIndex={-1}
              aria-hidden
              data-hint={!used || hint > 0}
              style={{
                left: `${x - w / 2}%`,
                top: `${y - h / 2}%`,
                width: `${w}%`,
                height: `${h}%`,
              }}
              onClick={(e) => {
                e.stopPropagation();
                setUsed(true);
                setHint(0);
                onGo(to);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
