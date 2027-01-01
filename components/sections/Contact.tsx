import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import LocalTime from "@/components/ui/LocalTime";
import ContactForm from "./ContactForm";
import { EMAIL, LIVE_SOCIALS, LOCATION } from "@/lib/contact";

/**
 * The question and the address on the left, the mail on the right,
 * sharing one top and one bottom edge. Anyone who would rather not
 * fill in a form leaves with the email in one glance.
 */

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-ask">
        <Reveal>
          <h2 className="contact-title">Got something worth building?</h2>
          <p className="contact-how">
            Fill in the <mark>highlighted</mark> parts and send it.
          </p>
        </Reveal>
      </div>

      <ContactForm />

      <div className="contact-direct">
        <div>
          <p>Prefer email?</p>
          <Link href={`mailto:${EMAIL}`} className="contact-mail">
            {EMAIL}
          </Link>
        </div>
        <div>
          <p>
            {LOCATION}. It&apos;s <LocalTime /> here.
          </p>
          <ul>
            {LIVE_SOCIALS.map((s) => (
              <li key={s.label}>
                <Link href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
