import ScrollHead from "@/components/ui/ScrollHead";
import Poster from "./Poster";
import WorkDeck from "./WorkDeck";
import { WORK } from "@/lib/work";

/**
 * One project per screen, each sliding over the last. The posters share
 * one layout; only the sheet of paper behind the phone changes ink. The phones run on captures of the real apps with
 * sample data in them.
 */
export default function Work() {
  return (
    <section id="work" className="relative">
      <div className="px-(--gut) pb-20 pt-32 lg:pb-28 lg:pt-44">
        <ScrollHead top="Selected" bottom="Work" />
        <p className="mt-10 max-w-[46ch] text-[17px] leading-[1.7] text-muted">
          Four apps I built end to end. Pick up a phone and look around. The
          screens are real, the data in them is made up.
        </p>
      </div>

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
