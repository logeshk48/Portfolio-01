/**
 * Four projects. Every field here is drawn from what was actually
 * built: no metrics, no users, no results. Links are optional by
 * type, so a project without a repo simply renders no repo button
 * rather than a dead one.
 *
 * Each project is a poster in the site's own colours: its name, a
 * cutout, and a phone that can be used. The spots on a screen are where
 * that app's own menu sits in the capture, so tapping Habits in the
 * phone goes to Habits.
 */

export interface Project {
  slug: string;
  name: string;
  kind: string;
  year: string;
  status: "Shipped" | "Building";
  summary: string;
  problem: string;
  features: string[];
  stack: string[];
  hard: string;
  /** the name on the poster, short enough to set large */
  word: string;
  cut: { src: string; w: number; h: number };
  links?: { live?: string; repo?: string };
  /** three screens, front one first */
  shots: Shot[];
}

/** somewhere to tap: the screen it opens, then centre x, y, width and
    height, all in percent of the screen */
export type Spot = [to: number, x: number, y: number, w: number, h: number];

export interface Shot {
  src: string;
  label: string;
  spots: Spot[];
}

/** one button in an app's bottom menu */
const tab = (to: number, x: number): Spot => [to, x, 94.6, 17, 9];

/** screens live at /img/work/shots/<slug>-1..3.webp */
function shots(slug: string, screens: [label: string, spots: Spot[]][]): Shot[] {
  return screens.map(([label, spots], i) => ({
    src: `/img/work/shots/${slug}-${i + 1}.webp`,
    label,
    spots,
  }));
}

export const WORK: Project[] = [
  {
    slug: "aegis",
    name: "Aegis",
    kind: "AI personal assistant",
    year: "2026",
    status: "Shipped",
    summary:
      "Type or say your day in plain English, and it does the organising.",
    problem:
      "Most productivity apps fail because using them is itself a chore. Every task means tapping, typing, picking a date, choosing a category. Aegis inverts that: you talk, it structures.",
    features: [
      "One plain sentence becomes three dated tasks",
      "RAG question answering grounded in your own tasks, habits and diary",
      "Habit tracking with a seven-day grid and momentum status",
      "A 7 AM digest email built by a cron job with per-user error isolation",
    ],
    stack: [
      "React",
      "Vite",
      "Node",
      "Express",
      "MongoDB",
      "Groq",
      "JWT",
      "Web Speech API",
    ],
    hard: "Isolating the AI behind a service layer. When one provider's free tier turned out to have zero quota, swapping the whole thing out was a five-line change in a single file. When a model was later retired, moving its name to an environment variable meant no redeploy at all.",
    word: "Aegis",
    cut: { src: "/img/work/cut/aegis.webp", w: 390, h: 1061 },
    shots: shots("aegis", [
      ["Home", [tab(1, 61), tab(2, 50)]],
      ["Habits", [tab(0, 12), tab(2, 35)]],
      ["Tasks", [tab(0, 12.5), tab(1, 61.5)]],
    ]),
    links: { live: "https://aegis-ivory.vercel.app/" },
  },
  {
    slug: "fitlog",
    name: "Fitlog",
    kind: "Fitness tracker, AI coach",
    year: "2026",
    status: "Shipped",
    summary:
      "Workout logging, training plans and a coach that has actually read your history.",
    problem:
      "Generic fitness advice is useless because it knows nothing about you. Fitlog's coach is handed your real logged workouts, your goals and your level before it answers anything.",
    features: [
      "Interactive SVG muscle map with an exercise breakdown per group",
      "Filter by muscle, log sets and reps, rest, save",
      "Seven-day plan builder with muscle coverage per day",
      "Achievements that unlock from real data, never from a counter",
    ],
    stack: [
      "React 19",
      "Vite",
      "Firebase Auth",
      "Firestore",
      "Framer Motion",
      "Gemini API",
    ],
    hard: "Shipping a single-page app on GitHub Pages, which serves static files and knows nothing about client routes. HashRouter and a custom base path were the price of free hosting.",
    word: "Fitlog",
    cut: { src: "/img/work/cut/fitlog.webp", w: 1295, h: 830 },
    shots: shots("fitlog", [
      ["Body map", [tab(2, 11.6), tab(1, 69)]],
      ["Stats", [tab(2, 11.6)]],
      // the muscle card on the dashboard opens the map
      ["Home", [[0, 50, 36.5, 92, 17], tab(1, 69)]],
    ]),
    links: { live: "https://logeshk48.github.io/fitlog/#/" },
  },
  {
    slug: "gcc",
    name: "GCC Finance",
    kind: "Freelance, cricket club",
    year: "2026",
    status: "Shipped",
    summary:
      "Replaced a club's spreadsheets and WhatsApp threads with one live ledger.",
    problem:
      "Golden Cricket Club tracked member payments, dues and expenses across spreadsheets, chat messages and cash notes. Nobody could answer what the club actually had. Now every member sees the same number from their phone.",
    features: [
      "Live balance, collection against expenses, monthly flow",
      "Payment status and history for every member",
      "Category-wise expenses with month filters",
      "Admin panel for payments, rates, members and carry-over",
    ],
    stack: ["React 18", "Vite", "Firebase Firestore", "React Router", "Vercel"],
    hard: "The year rollover. On the first of January the app has to create next year's document, carry the closing balance forward and copy every member across, without anyone doing anything, and without touching the previous year's record.",
    word: "GCC",
    cut: { src: "/img/work/cut/gcc.webp", w: 679, h: 1061 },
    shots: shots("gcc", [
      ["Squad", [tab(2, 16.5), tab(1, 61)]],
      ["Expenses", [tab(2, 16.5), tab(0, 38.5)]],
      ["Balance", [tab(0, 38.5), tab(1, 61)]],
    ]),
    links: {
      live: "https://gcc-app-ashy.vercel.app/#/",
      repo: "https://github.com/logeshk48/gcc-app",
    },
  },
  {
    slug: "corpus",
    name: "Corpus",
    kind: "Personal finance",
    year: "2026",
    status: "Building",
    summary:
      "Money has three motions. Most apps track two. Corpus tracks all of them.",
    problem:
      "Salaried, freelance and founder income behave nothing alike, and the same person is often all three. Corpus tracks what comes in, what goes out and what grows, and answers one honest question: what can I actually spend today.",
    features: [
      "Safe-to-Spend: one number, after bills, tax and savings",
      "Income streams modelled separately from expenses",
      "Investments tracked alongside, not in a different app",
      "One codebase running as Android, iOS and web",
    ],
    stack: [
      "TypeScript",
      "React Native",
      "Expo",
      "Expo Router",
      "Firebase Auth",
      "Firestore",
    ],
    hard: "Choosing structure before features. Every component paired with its own styles file, one central design system, a strict screens and services split, all done up front, on a project that is still being built.",
    word: "Corpus",
    cut: { src: "/img/work/cut/corpus.webp", w: 566, h: 1062 },
    shots: shots("corpus", [
      ["Insights", [tab(1, 14)]],
      ["Today", [tab(0, 32)]],
      // its back arrow, top left
      ["Bills", [[1, 8, 4, 14, 7]]],
    ]),
    links: { repo: "https://github.com/logeshk48/corpus" },
  },
];