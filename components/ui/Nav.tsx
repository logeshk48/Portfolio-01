"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/**
 * One nav for the whole page.
 *
 * Over the hero it is a full-width bar with no surface of its own.
 * Once the hero is behind you it draws in to a floating glass pill,
 * and a marker slides to whichever section you are reading.
 *
 * On a phone the links move into a full-screen menu. It is a native
 * <dialog>, so focus trapping, Escape and the inert background all
 * come from the browser rather than from code that has to get them
 * right.
 */

const LINKS: [string, string][] = [
  ["Skills", "stack"],
  ["Work", "work"],
  ["About", "about"],
  ["LetsCook", "letscook"],
  ["Contact", "contact"],
];

/** Lenis owns the scroll position, so jumps have to go through it */
function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
  window.history.replaceState(null, "", `#${id}`);
}

/** his face leads to the name at the very end, where he stands up */
function goToName() {
  const end = document.documentElement.scrollHeight;
  if (window.__lenis) window.__lenis.scrollTo(end, { duration: 2 });
  else window.scrollTo(0, end);
}

export default function Nav() {
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  const list = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  // which section is under the middle of the screen
  useEffect(() => {
    let queued = 0;

    const read = () => {
      queued = 0;
      setCompact(window.scrollY > window.innerHeight * 0.5);

      const mid = window.innerHeight * 0.5;
      let current = "";
      for (const [, id] of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mid) current = id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!queued) queued = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // slide the marker under the active link
  useEffect(() => {
    const box = list.current;
    const m = marker.current;
    if (!box || !m) return;

    const link = box.querySelector<HTMLElement>(`[data-id="${active}"]`);
    m.style.opacity = link ? "1" : "0";
    if (!link) return;
    m.style.width = `${link.offsetWidth}px`;
    m.style.transform = `translateX(${link.offsetLeft}px)`;
  }, [active, compact]);

  const openMenu = () => {
    menu.current?.showModal();
    window.__lenis?.stop();
    setOpen(true);
  };

  const closeMenu = () => {
    menu.current?.close();
  };

  const jump = (e: React.MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (menu.current?.open) {
      menu.current.close();
      window.__lenis?.start();
    }
    goTo(id);
  };

  return (
    <header className="site-nav" data-compact={compact}>
      <nav className="site-nav-bar" aria-label="Main">
        <button
          type="button"
          className="site-nav-me"
          aria-label="See my photos"
          onClick={goToName}
        >
          <span>
            <Image src="/img/me/face-2.webp" alt="" width={192} height={270} priority />
          </span>
        </button>
        <Link
          href="#main"
          onClick={(e) => jump(e, "main")}
          className="caps shrink-0 whitespace-nowrap text-[14px] leading-none text-text"
        >
          Logesh<span className="text-muted">&#8202;K</span>
        </Link>

        <span className="site-nav-role label">
          <span className="dot size-[5px] rounded-full bg-ice" />
          Software Developer · AI Builder
        </span>

        <div ref={list} className="site-nav-links">
          <span ref={marker} className="site-nav-marker" aria-hidden />
          {LINKS.map(([label, id]) => (
            <Link
              key={id}
              href={`#${id}`}
              data-id={id}
              aria-current={active === id ? "location" : undefined}
              onClick={(e) => jump(e, id)}
              className="site-nav-link"
            >
              {label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="site-nav-toggle"
          aria-expanded={open}
          onClick={openMenu}
        >
          Menu
        </button>
      </nav>

      <dialog
        ref={menu}
        className="site-menu"
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => {
          window.__lenis?.start();
          setOpen(false);
        }}
      >
        <button type="button" className="site-menu-close" onClick={closeMenu}>
          Close
        </button>
        <div className="site-menu-list">
          {LINKS.map(([label, id], i) => (
            <Link
              key={id}
              href={`#${id}`}
              onClick={(e) => jump(e, id)}
              className="site-menu-link"
              style={{ "--i": i } as React.CSSProperties}
            >
              {label}
            </Link>
          ))}
        </div>
      </dialog>
    </header>
  );
}
