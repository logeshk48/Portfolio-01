"use client";

import Image from "next/image";
import { useState } from "react";
import type { Shot } from "@/lib/work";

/**
 * Three screens of one app, standing in space.
 *
 * They arrive stacked and fan out as the section scrolls in (--e, set
 * by the deck). Pressing one at the back brings it to the front, so
 * the screens can be read rather than only admired.
 */
export default function Phones({ name, shots }: { name: string; shots: Shot[] }) {
  const [front, setFront] = useState(0);

  return (
    <div className="phones" role="group" aria-label={`${name} screens`}>
      {shots.map((s, i) => (
        <button
          key={s.src}
          type="button"
          className="phone"
          data-pos={(i - front + shots.length) % shots.length}
          aria-pressed={i === front}
          aria-label={`Show ${s.label}`}
          onClick={() => setFront(i)}
        >
          <Image
            src={s.src}
            alt={`${name}, ${s.label}`}
            width={640}
            height={1385}
            sizes="(max-width: 1023px) 52vw, 320px"
            draggable={false}
          />
        </button>
      ))}
    </div>
  );
}
