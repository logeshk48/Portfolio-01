/**
 * Let's Cook Technologies: the name Logesh and his team freelance
 * under, not a solo side project. Services are the ones listed on
 * letscooktech.com. Its client numbers are deliberately not repeated
 * here: they belong to the team's own page, not to one person's
 * portfolio.
 */

export const LETSCOOK = {
  url: "https://letscooktech.com/",
  audience: "businesses, startups and students",
} as const;

/** what the team takes on, as listed on letscooktech.com */
export const SERVICES: { title: string; blurb: string; detail: string }[] = [
  {
    title: "Websites",
    blurb: "Business sites and portfolios that load quickly and look sharp.",
    detail: "Works on every device, ready for Google search, clean code.",
  },
  {
    title: "Mobile apps",
    blurb: "Android and iOS, built from one codebase.",
    detail: "Live data, notifications, offline mode, help with both app stores.",
  },
  {
    title: "Applications",
    blurb: "Dashboards, portals, billing systems and internal tools.",
    detail: "Logins for each role, connected to the tools you already use.",
  },
  {
    title: "UI and UX design",
    blurb: "A rough idea, turned into something clear and usable.",
    detail: "Wireframes, clickable prototypes and design systems.",
  },
  {
    title: "AI ads",
    blurb: "Video and image ads made with AI and finished by people.",
    detail: "Copy that matches the brand, sized for Instagram and YouTube.",
  },
  {
    title: "Student projects",
    blurb: "Final-year builds, with everything needed to defend them.",
    detail: "Source code, documents, live demo and a one-to-one explanation.",
  },
  {
    title: "Support",
    blurb: "Still there after launch.",
    detail: "Hosting, domain, backups, monitoring and improvements.",
  },
];

export type Kind = "website" | "app" | "dashboard";

export const KINDS: { id: Kind; label: string; ask: string }[] = [
  { id: "website", label: "Website", ask: "a website" },
  { id: "app", label: "Mobile app", ask: "a mobile app" },
  { id: "dashboard", label: "Dashboard", ask: "a dashboard" },
];

/* ── the businesses it knows how to build for ──── */

export type TradeId = "garage" | "bakery" | "salon" | "gym" | "shop";

export interface Trade {
  id: TradeId;
  label: string;
  /** shown until they type a name */
  sample: string;
  /** words in a name that give the business away */
  match: RegExp;
  accent: string;
  line: string;
  ask: string;
  picks: [string, string, string];
  verb: string;
  steps: [string, string, string];
  staff: string;
  mine: string;
  alert: string;
  total: string;
  /** dashboard cards: what, detail, rupees, which column */
  cards: { what: string; detail: string; price: number; at: number }[];
}

/* everything below is made up for the demo */
export const TRADES: Trade[] = [
  {
    id: "shop",
    label: "Clothes",
    sample: "Your Shop",
    match:
      /shop|store|textile|silk|saree|cloth|fashion|boutique|tailor|wear|garment|style|mart\b/i,
    accent: "#ff3d8b",
    line: "New colours on the rail every Friday.",
    ask: "What are you after?",
    picks: ["Shirts", "Kurtas", "Sarees"],
    verb: "Try on",
    steps: ["Ordered", "Packing", "On its way"],
    staff: "The shop's phone",
    mine: "My parcel",
    alert: "Your parcel is on its way",
    total: "Sent today",
    cards: [
      { what: "Yellow shirt", detail: "Size M", price: 899, at: 0 },
      { what: "Blue kurta", detail: "Size L", price: 1250, at: 0 },
      { what: "Silk saree", detail: "Magenta", price: 4200, at: 1 },
      { what: "Green shirt", detail: "Size S", price: 899, at: 2 },
    ],
  },
  {
    id: "bakery",
    label: "Bakery",
    sample: "Your Bakery",
    match:
      /bak(e|ing)|cake|bread|sweet|caf[eé]|coffee|\btea\b|\bmess\b|hotel|restaurant|food|biryani|kitchen|tiffin|juice|pizza|snack/i,
    accent: "#ffb02e",
    line: "Out of the oven by seven.",
    ask: "What shall we bake?",
    picks: ["Sourdough loaf", "Butter buns", "Birthday cake"],
    verb: "Order for",
    steps: ["Ordered", "In the oven", "Ready"],
    staff: "The baker's phone",
    mine: "My order",
    alert: "Your order is ready, still warm",
    total: "Ready to collect",
    cards: [
      { what: "Birthday cake", detail: "1 kg, chocolate", price: 950, at: 0 },
      { what: "Butter buns", detail: "12 pieces", price: 240, at: 0 },
      { what: "Sourdough", detail: "2 loaves", price: 360, at: 1 },
      { what: "Tea cake", detail: "1 piece", price: 180, at: 2 },
    ],
  },
  {
    id: "salon",
    label: "Salon",
    sample: "Your Salon",
    match: /salon|saloon|barber|hair|beauty|parlou?r|\bspa\b|makeup|nail|bridal/i,
    accent: "#ff4a3d",
    line: "Walk in tired. Walk out sharp.",
    ask: "What are we doing?",
    picks: ["Haircut", "Beard trim", "Head massage"],
    verb: "Book",
    steps: ["Waiting", "Next in line", "Your turn"],
    staff: "The barber's phone",
    mine: "My chair",
    alert: "Your chair is free, come in",
    total: "In the chair",
    cards: [
      { what: "Arun", detail: "Haircut", price: 200, at: 0 },
      { what: "Divya", detail: "Hair colour", price: 1400, at: 0 },
      { what: "Imran", detail: "Beard trim", price: 120, at: 1 },
      { what: "Joseph", detail: "Head massage", price: 300, at: 2 },
    ],
  },
  {
    id: "gym",
    label: "Gym",
    sample: "Your Gym",
    match: /\bgym|\bfit|fitness|yoga|muscle|sport|academy|dance|boxing|turf/i,
    accent: "#ffe14a",
    line: "Show up. The rest is our job.",
    ask: "Which class?",
    picks: ["Strength", "Cardio", "Yoga"],
    verb: "Join on",
    steps: ["Booked", "Warming up", "Class on"],
    staff: "The coach's phone",
    mine: "My class",
    alert: "Your class is starting",
    total: "In class now",
    cards: [
      { what: "Strength", detail: "6:00, 8 people", price: 2400, at: 0 },
      { what: "Yoga", detail: "7:30, 12 people", price: 3000, at: 0 },
      { what: "Cardio", detail: "5:30, 10 people", price: 2000, at: 1 },
      { what: "Boxing", detail: "5:00, 6 people", price: 1800, at: 2 },
    ],
  },
  {
    id: "garage",
    label: "Garage",
    sample: "Your Garage",
    match: /garage|bike|auto|motor|mechanic|tyre|wheel|\bcars?\b/i,
    accent: "#ff5a1f",
    line: "Leave it in the morning. Ride it home tonight.",
    ask: "What does it need?",
    picks: ["Full service", "Brakes", "Oil change"],
    verb: "Book",
    steps: ["Received", "On the lift", "Ready"],
    staff: "The mechanic's phone",
    mine: "My bike",
    alert: "Your bike is ready",
    total: "Ready to collect",
    cards: [
      { what: "Black 150", detail: "Full service", price: 1800, at: 0 },
      { what: "Red scooter", detail: "Brakes", price: 650, at: 0 },
      { what: "Blue tourer", detail: "Oil change", price: 900, at: 1 },
      { what: "Grey 125", detail: "New tyre", price: 2100, at: 2 },
    ],
  },
];

/** what kind of business a name sounds like, if it gives it away */
export const guess = (name: string) =>
  TRADES.find((t) => t.match.test(name))?.id;

/**
 * The code on the sheet. Every token is tagged by hand so there
 * is no highlighter to ship: k keyword, s string, t tag, n plain.
 */
export type Tok = [kind: "k" | "s" | "t" | "n", text: string];

const q = (s: string) => JSON.stringify(s);

export function source(kind: Kind, name: string, t: Trade): Tok[][] {
  const s = q(name);
  if (kind === "website")
    return [
      [["k", "export default function "], ["n", "Home() {"]],
      [["k", "  const "], ["n", "[day, setDay] = useState("], ["s", '"Tue"'], ["n", ");"]],
      [["k", "  const "], ["n", "[pick, setPick] = useState("], ["s", q(t.picks[0])], ["n", ");"]],
      [],
      [["k", "  return "], ["n", "("]],
      [["t", "    <Page "], ["n", "photo="], ["s", `"/${t.id}.webp"`], ["n", " accent="], ["s", q(t.accent)], ["t", ">"]],
      [["t", "      <Nav "], ["n", "name={"], ["s", s], ["n", "} "], ["t", "/>"]],
      [["t", "      <h1>"], ["n", name], ["t", "</h1>"]],
      [["t", "      <p>"], ["n", t.line], ["t", "</p>"]],
      [["t", "      <Booking"]],
      [["n", "        day={day} onDay={setDay}"]],
      [["n", "        pick={pick} onPick={setPick}"]],
      [["n", "        onBook={() => book({ day, pick })}"]],
      [["t", "      />"]],
      [["t", "    </Page>"]],
      [["n", "  );"]],
      [["n", "}"]],
    ];
  if (kind === "app")
    return [
      [["k", "export function "], ["n", "Track({ id }) {"]],
      [["k", "  const "], ["n", "order = useLive("], ["s", "`orders/${id}`"], ["n", ");"]],
      [],
      [["n", "  useEffect(() => {"]],
      [["k", "    if "], ["n", "(order.step === "], ["s", q(t.steps[2])], ["n", ") {"]],
      [["n", "      notify("], ["s", s], ["n", ", "], ["s", q(t.alert)], ["n", ");"]],
      [["n", "    }"]],
      [["n", "  }, [order.step]);"]],
      [],
      [["k", "  return "], ["n", "("]],
      [["t", "    <Screen "], ["n", "title={"], ["s", s], ["n", "}"], ["t", ">"]],
      [["t", "      <Steps "], ["n", "at={order.step} "], ["t", "/>"]],
      [["t", "    </Screen>"]],
      [["n", "  );"]],
      [["n", "}"]],
    ];
  return [
    [["k", "export default async function "], ["n", "Today() {"]],
    [["k", "  const "], ["n", "jobs = "], ["k", "await "], ["n", "db.query("], ["s", "`"]],
    [["s", "    select what, detail, price, step"]],
    [["s", "    from jobs where day = today()"]],
    [["s", "  `"], ["n", ");"]],
    [["k", "  const "], ["n", "done = jobs.filter((j) => j.step === "], ["s", q(t.steps[2])], ["n", ");"]],
    [],
    [["k", "  return "], ["n", "("]],
    [["t", "    <Shell "], ["n", "name={"], ["s", s], ["n", "}"], ["t", ">"]],
    [["t", "      <Total "], ["n", "label="], ["s", q(t.total)], ["n", " of={sum(done)} "], ["t", "/>"]],
    [["t", "      <Board "], ["n", "jobs={jobs} onMove={moveJob}"]],
    [["n", "        columns={["], ["s", t.steps.map(q).join(", ")], ["n", "]}"]],
    [["t", "      />"]],
    [["t", "    </Shell>"]],
    [["n", "  );"]],
    [["n", "}"]],
  ];
}
