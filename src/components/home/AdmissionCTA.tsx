import { Phone, MessageCircle } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { Reveal } from "@/components/shared/Reveal";
import { AnchorButton, LinkButton } from "@/components/shared/Button";
import { ENQUIRY_HREF, phoneHref, phoneLabel, whatsappAsk } from "@/lib/contact";

/**
 * End band: the next step, with the same labels as everywhere else.
 * (The shimmer button that was here was a <button> that navigated with
 * JavaScript and a never-ending shimmer; this is a real link.)
 */
export function AdmissionCTA() {
  return (
    <section className="relative isolate overflow-clip bg-emerald-700 py-20 text-white md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(60% 100% at 80% 20%, rgba(200,164,93,0.35), transparent 55%), radial-gradient(50% 80% at 0% 100%, rgba(16,29,53,0.6), transparent 60%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/10"
      />
      <Container className="relative text-center">
        <Reveal direction="up">
          <p className="eyebrow text-gold-300">Admissions</p>
        </Reveal>
        <Reveal direction="up" delay={0.05}>
          <h2 className="mx-auto mt-4 max-w-3xl font-display type-h2 text-balance">
            Give Your Child a Stronger Foundation for Tomorrow.
          </h2>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <p className="mx-auto mt-5 max-w-2xl type-lead text-pretty text-on-dark-soft">
            Discover an educational environment where knowledge, values and
            personal development go hand in hand.
          </p>
        </Reveal>
        <Reveal direction="up" delay={0.15}>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <LinkButton href={ENQUIRY_HREF} size="lg" variant="gold" withArrow>
              Admission Enquiry
            </LinkButton>
            <AnchorButton
              href={whatsappAsk("I would like to ask about admission.")}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              variant="secondary"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Ask on WhatsApp
            </AnchorButton>
            <AnchorButton href={phoneHref} size="lg" variant="secondary">
              <Phone className="h-5 w-5" aria-hidden="true" />
              Call {phoneLabel}
            </AnchorButton>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
