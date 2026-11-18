import { GraduationCap, Moon, Sparkles } from "lucide-react";
import { school, type PhilosophyKey } from "@/data/school";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/shared/Reveal";

const icons: Record<PhilosophyKey, typeof GraduationCap> = {
  academics: GraduationCap,
  islamic: Moon,
  holistic: Sparkles,
};

export function Philosophy() {
  return (
    <section className="section-pad bg-ivory" aria-labelledby="philosophy-heading">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="Our philosophy"
          id="philosophy-heading"
          title="Growing Through Knowledge and Values."
          description="Education at Rightway is built on three pillars that shape capable, confident and compassionate individuals."
          className="mx-auto items-center"
        />

        <RevealGroup className="mt-14 grid gap-6 md:grid-cols-3">
          {/* Three pillars, not a sequence: no 01/02/03 numbering, and no
              hover lift on cards that are not links. */}
          {school.philosophy.map((p) => {
            const Icon = icons[p.key];
            return (
              <RevealItem key={p.key}>
                <article className="relative flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-white p-8 shadow-soft">
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] bg-emerald/10 text-emerald"
                    aria-hidden="true"
                  >
                    <Icon className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-6 font-display type-h3 text-navy">{p.title}</h3>
                  <p className="mt-3 text-pretty leading-relaxed text-muted">
                    {p.body}
                  </p>
                </article>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </Container>
    </section>
  );
}
