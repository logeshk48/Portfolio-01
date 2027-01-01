/**
 * Four chapters. The whole story, told once.
 *
 * The original brief said it in nine words: "I started with
 * electronics. Then software caught my attention. Then I started
 * building." Everything here is an expansion of that rhythm, not a
 * replacement for it.
 */

export interface Chapter {
  /** where the year counter rests, as years after 2020. The middle of the
      degree has no exact year, so there it keeps moving */
  years: [from: number, to: number];
  /** the name under the progress line */
  name: string;
  title: string;
  body: string;
  where: string;
  picture: string;
  /** the light it throws on the room, seen from outside the set */
  glow: string;
}

export const CHAPTERS: Chapter[] = [
  {
    years: [0, 0],
    name: "Electronics",
    title: "It started with electronics",
    body: "Four years of circuits, signals and embedded systems. I learned how things work at the level below the software.",
    where: "B.E. in Electronics and Communication, Nandha Engineering College",
    picture: "/img/tv/film-board.webp",
    glow: "#35c98b",
  },
  {
    years: [1, 3],
    name: "Software",
    title: "Then software caught me",
    body: "Somewhere in the middle of the degree, code got more interesting than boards. Nothing about that has changed since.",
    where: "Self-taught",
    picture: "/img/tv/film-code.webp",
    glow: "#6f86ff",
  },
  {
    years: [4, 4],
    name: "Dataclap",
    title: "Then came work",
    body: "Graduated at 8.1 CGPA and started in June, working in data annotation. The projects kept happening after hours.",
    where: "Dataclap Digital Ventures",
    picture: "/img/tv/film-cap.webp",
    glow: "#e3cba0",
  },
  {
    years: [6, 6],
    name: "Let's Cook",
    title: "And now, Let's Cook",
    body: "A technology company built with a team, alongside the day job. Websites, mobile apps and AI.",
    where: "Let's Cook Technologies",
    picture: "/img/tv/film-desk.webp",
    glow: "#ff5a1f",
  },
];

/** the closing lines, kept as data so the rhythm stays visible */
export const CREED: string[] = [
  "Still learning.",
  "Still experimenting.",
  "Still shipping.",
];
