import { school } from "@/data/school";
import { Container } from "@/components/shared/Container";
import { RevealGroup, RevealItem } from "@/components/shared/Reveal";

/**
 * Confirmed figures only, shown as they are. (The count-up started at
 * "0+" until JavaScript ran and the band scrolled into view, so the HTML
 * carried a wrong number; and a "100%" non-metric has been removed.)
 */
export function Statistics() {
  return (
    <section className="relative isolate overflow-clip bg-navy" aria-label="School at a glance">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(60% 120% at 50% 0%, rgba(23,107,80,0.4), transparent 60%)",
        }}
      />
      <Container className="relative py-14 md:py-20">
        <RevealGroup className="grid grid-cols-3 gap-4 sm:gap-10">
          {Object.values(school.stats).map((s) => (
            <RevealItem key={s.label} className="text-center sm:text-left">
              <p className="font-display text-[1.75rem] font-semibold leading-none text-gold-300 sm:text-5xl">
                {s.figure}
              </p>
              <p className="mt-2 text-sm text-on-dark-soft sm:text-base">{s.label}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}
