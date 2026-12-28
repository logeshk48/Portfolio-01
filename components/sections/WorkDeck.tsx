"use client";

import { useEffect, useRef } from "react";

/**
 * The deck.
 *
 * Every project is a full screen that sticks to the top while the
 * next one slides over it. CSS position: sticky does the pinning; this
 * only measures. Two numbers are written per card:
 *
 *   --e  0 → 1 as the card arrives, which fans its phones open
 *   --o  0 → 1 as the next card covers it, which pushes it back
 *
 * On small or short screens the cards are ordinary blocks and only
 * --e is used.
 */
export default function WorkDeck({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const deck = ref.current;
    if (!deck) return;

    const cards = Array.from(
      deck.querySelectorAll<HTMLElement>("[data-card]")
    );
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      cards.forEach((c) => c.style.setProperty("--e", "1"));
      return;
    }

    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    let frame = 0;

    const tick = () => {
      const vh = window.innerHeight;
      const tops = cards.map((c) => c.getBoundingClientRect().top);

      cards.forEach((c, i) => {
        const enter = clamp(1 - (tops[i] - vh * 0.06) / (vh * 0.8));
        const over = i < cards.length - 1 ? clamp(1 - tops[i + 1] / vh) : 0;
        c.style.setProperty("--e", enter.toFixed(4));
        c.style.setProperty("--o", over.toFixed(4));
      });
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(deck);

    // Tabbing back into a covered card would put focus behind the one
    // on top of it. The browser thinks a stuck card is already in
    // view, so it has to be scrolled to by hand.
    const onFocus = (e: FocusEvent) => {
      const slot = (e.target as HTMLElement).closest<HTMLElement>("[data-slot]");
      const card = slot?.querySelector<HTMLElement>("[data-card]");
      if (!slot || !card) return;
      if (Number(card.style.getPropertyValue("--o")) < 0.05) return;
      const y = slot.getBoundingClientRect().top + window.scrollY;
      if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    };
    deck.addEventListener("focusin", onFocus);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      deck.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <div ref={ref} className="deck">
      {children}
    </div>
  );
}
