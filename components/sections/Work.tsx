import Link from "next/link";
import ScrollHead from "@/components/ui/ScrollHead";
import Phones from "./Phones";
import ProjectTabs from "./ProjectTabs";
import WorkDeck from "./WorkDeck";
import { WORK } from "@/lib/work";

/**
 * One project per screen, each in its own app's colours, each sliding
 * over the last. The screens are captures of the real apps running on
 * sample data.
 *
 * Links are optional by type, so a project without a repo renders no
 * repo button — never a dead one.
 */

const btn = [
  "pill-btn label-lg border border-white/20 text-text",
  "transition-colors duration-500",
].join(" ");

const btnSolid = [
  "pill-btn pill-lit label-lg border",
  "transition-colors duration-500",
].join(" ");

export default function Work() {
  return (
    <section id="work" className="relative">
      <div className="px-(--gut) pb-20 pt-32 lg:pb-28 lg:pt-44">
        <ScrollHead top="Selected" bottom="Work" />
        <p className="mt-10 max-w-[46ch] text-[17px] font-light leading-[1.7] text-muted">
          Four things I built end to end. Tap a phone to bring that screen
          forward.
        </p>
      </div>

      <WorkDeck>
        {WORK.map((p, i) => (
          <div key={p.slug} data-slot className="deck-slot">
            <article
              data-card
              className="deck-card"
              data-flip={i % 2 === 1}
              style={
                {
                  "--base": p.tint[0],
                  "--tint": p.tint[1],
                } as React.CSSProperties
              }
            >
              <div className="deck-inner">
                <div className="deck-copy">
                  <p className="deck-kind">
                    {p.kind}
                    <span className="deck-status" data-live={p.status === "Shipped"}>
                      {p.status} {p.year}
                    </span>
                  </p>

                  <h3 className="deck-name">{p.name}</h3>
                  <p className="deck-summary">{p.summary}</p>

                  <ProjectTabs project={p} />

                  <p className="deck-stack">{p.stack.join(", ")}</p>

                  {(p.links?.live || p.links?.repo) && (
                    <div className="mt-6 flex flex-wrap gap-[10px]">
                      {p.links.live && (
                        <Link
                          href={p.links.live}
                          target="_blank"
                          rel="noreferrer"
                          className={btnSolid}
                        >
                          <span>Open {p.name}</span>
                          <span className="arw" aria-hidden>
                            &#8599;
                          </span>
                        </Link>
                      )}
                      {p.links.repo && (
                        <Link
                          href={p.links.repo}
                          target="_blank"
                          rel="noreferrer"
                          className={btn}
                        >
                          <span>Code</span>
                          <span className="arw" aria-hidden>
                            &#8599;
                          </span>
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                <Phones name={p.name} shots={p.shots} />
              </div>
            </article>
          </div>
        ))}
      </WorkDeck>
    </section>
  );
}
