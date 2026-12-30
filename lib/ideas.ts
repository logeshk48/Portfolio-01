/** What I want to build, as a playlist. Covers live in /img/covers. */
export interface Idea {
  title: string;
  line: string;
  /** one plain sentence on how it works, above the demo */
  how: string;
  cover: string;
  /** the cover's colours without the cutout, for the room behind it */
  room: string;
  /** the cover's two inks */
  ink: [string, string];
}

const idea = (title: string, line: string, file: string, how: string, a: string, b: string): Idea => ({
  title,
  line,
  how,
  cover: `/img/covers/${file}.webp`,
  room: `/img/covers/room-${file}.webp`,
  ink: [a, b],
});

export const IDEAS: Idea[] = [
  idea("AI Agents", "That finish the job", "agents", "Give it a goal. It works out the steps, uses your apps, and asks before it acts.", "#ff5a1f", "#2436ff"),
  idea("SaaS", "One problem, solved well", "saas", "Build a feature once, and every customer has it at the same moment.", "#6d2bff", "#ffd000"),
  idea("Automation", "So nobody does it twice", "automation", "File a few invoices by hand. Then let the machine do the rest.", "#ffd000", "#f0142f"),
  idea("RAG Systems", "Answers from your documents", "rag", "Ask a question. It finds the exact line in the document and answers from that.", "#00d66b", "#ff4fb0"),
  idea("Developer Tools", "For people like me", "tools", "Paste broken JSON and get clean JSON back. Edit it and try your own.", "#19c8ff", "#ff5a1f"),
  idea("Building MVPs", "From idea to first users", "mvp", "You have 14 days. Cut features until the first version fits.", "#ff4fb0", "#ffd000"),
  idea("Product Building", "Design, code, ship", "building", "Drag across to take the same screen from sketch to finished product.", "#f0142f", "#19c8ff"),
  idea("AI Products", "Useful from day one", "products", "Write the way you talk. It pulls out the details while you type.", "#c4f000", "#6d2bff"),
  idea("Startups", "From zero, with a team", "startups", "Hold the button to build. Let go too early and you fall back down.", "#2436ff", "#ff5a1f"),
  idea("Ideas Into Products", "The reason for all of it", "ideas", "Type your idea and see it as a poster. Like it? Send it to me.", "#ff4fb0", "#19c8ff"),
];
