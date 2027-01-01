import Poster from "./Poster";
import WorkDeck from "./WorkDeck";
import WorkTitle from "./WorkTitle";
import { WORK } from "@/lib/work";

/**
 * One project per screen, each sliding over the last. The posters share
 * one layout; only the sheet of paper behind the phone changes ink. The phones run on captures of the real apps with
 * sample data in them.
 */
export default function Work() {
  return (
    <section id="work" className="relative">
      <WorkTitle />

      <WorkDeck>
        {WORK.map((p, i) => (
          <div key={p.slug} data-slot className="deck-slot">
            <Poster project={p} sheet={i % 2 ? "ice" : "violet"} />
          </div>
        ))}
      </WorkDeck>
    </section>
  );
}
