/** What I want to build, as a playlist. Covers live in /img/covers. */
export interface Idea {
  title: string;
  line: string;
  cover: string;
  /** the cover's colours without the cutout, for the room behind it */
  room: string;
}

const idea = (title: string, line: string, file: string): Idea => ({
  title,
  line,
  cover: `/img/covers/${file}.webp`,
  room: `/img/covers/room-${file}.webp`,
});

export const IDEAS: Idea[] = [
  idea("AI Agents", "That finish the job", "agents"),
  idea("SaaS", "One problem, solved well", "saas"),
  idea("Automation", "So nobody does it twice", "automation"),
  idea("RAG Systems", "Answers from your documents", "rag"),
  idea("Developer Tools", "For people like me", "tools"),
  idea("Building MVPs", "From idea to first users", "mvp"),
  idea("Product Building", "Design, code, ship", "building"),
  idea("AI Products", "Useful from day one", "products"),
  idea("Startups", "From zero, with a team", "startups"),
  idea("Ideas Into Products", "The reason for all of it", "ideas"),
];
