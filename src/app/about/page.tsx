import type { Metadata } from "next";
import { Target, Compass, BookOpen, Users } from "lucide-react";
import { school, vision, mission } from "@/data/school";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { Philosophy } from "@/components/home/Philosophy";
import { PrincipalMessage } from "@/components/home/PrincipalMessage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Rightway Matriculation School, Madurai — our story, vision, mission and the values that shape our approach to education.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Rightway"
        title="A School Built on Knowledge and Values"
        description={`Managed by ${school.trust}, we are committed to meaningful education that develops well-rounded, responsible individuals.`}
        imageLabel="School campus"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {/* Introduction */}
      <section className="section-pad bg-ivory">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Who we are"
              title="Education That Goes Beyond Classrooms."
              description={`${school.name} is an educational institution established with a vision to provide meaningful education. We develop students through academics, Islamic studies, moral values and co-curricular experiences.`}
            />
            <Reveal direction="up" delay={0.15}>
              <p className="mt-5 text-pretty leading-relaxed text-muted">
                Our belief is simple: education is not restricted to textbooks. We
                focus on nurturing knowledgeable, responsible and well-rounded
                individuals who are prepared for life beyond school.
              </p>
            </Reveal>
          </div>
          <Reveal direction="left">
            <ImagePlaceholder label="Students on campus" tone="emerald" ratio="wide" />
          </Reveal>
        </Container>
      </section>

      {/* History */}
      <section className="section-pad bg-white">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right" className="order-2 lg:order-1">
            <ImagePlaceholder label="School building" tone="navy" ratio="wide" />
          </Reveal>
          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Our story"
              title="History & Establishment"
              description={`${school.name} was established in ${school.founded} with the aim of combining strong academics with Islamic education and character development.`}
            />
            {/* Awaiting the school: key milestones (the founding year, 2011, is confirmed).
                Kept in the markup, hidden, so the page is complete the day
                the facts arrive. Never shown as "to be added". */}
            <div hidden data-awaiting="Key milestones" />
          </div>
        </Container>
      </section>

      {/* Vision & Mission */}
      <section className="section-pad bg-navy-900 text-white">
        <Container>
          <RevealGroup className="grid gap-6 md:grid-cols-2">
            <RevealItem>
              <article className="h-full rounded-[var(--radius-lg)] border border-white/10 bg-white/5 p-8">
                <span className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] bg-gold/15 text-gold-300" aria-hidden="true">
                  <Compass className="h-7 w-7" strokeWidth={1.6} />
                </span>
                <h3 className="mt-6 font-display type-h3">Our Vision</h3>
                <p className="mt-3 text-pretty leading-relaxed text-on-dark-soft">{vision}</p>
              </article>
            </RevealItem>
            <RevealItem>
              <article className="h-full rounded-[var(--radius-lg)] border border-white/10 bg-white/5 p-8">
                <span className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] bg-gold/15 text-gold-300" aria-hidden="true">
                  <Target className="h-7 w-7" strokeWidth={1.6} />
                </span>
                <h3 className="mt-6 font-display type-h3">Our Mission</h3>
                <p className="mt-3 text-pretty leading-relaxed text-on-dark-soft">{mission}</p>
              </article>
            </RevealItem>
          </RevealGroup>
        </Container>
      </section>

      {/* Educational philosophy (reused) */}
      <Philosophy />

      {/* Islamic approach */}
      <section className="section-pad bg-white">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Our approach"
              title="Islamic Education & Moral Values"
              description="Our Islamic identity is expressed through values — faith, discipline, compassion and ethical responsibility — woven thoughtfully into everyday learning."
            />
            <Reveal direction="up" delay={0.15}>
              <ul className="mt-6 flex flex-col gap-3">
                {[
                  "Moral and character development alongside academics",
                  "Respect, discipline and compassion in daily school life",
                  "A caring environment that supports every learner",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3 text-muted">
                    <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-emerald" strokeWidth={1.75} aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal direction="left">
            <ImagePlaceholder label="Islamic studies" tone="emerald" ratio="wide" />
          </Reveal>
        </Container>
      </section>

      {/* Management & leadership: awaiting approved profiles. The trust is
          already named in the page title band. Hidden (not "will be
          published") until the school supplies the profiles. */}
      <section hidden data-awaiting="Approved management and leadership profiles" className="section-pad bg-ivory">
        <Container>
          <SectionHeading
            align="center"
            className="mx-auto items-center"
            eyebrow="Leadership"
            title="Management & Leadership"
            description={`${school.name} is managed by ${school.trust}.`}
          />
          <Reveal direction="up" className="mx-auto mt-10 flex max-w-md items-center gap-4 rounded-[var(--radius-lg)] border border-line bg-white p-6 shadow-soft">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy/5 text-navy" aria-hidden="true">
              <Users className="h-6 w-6" />
            </span>
            <p className="text-sm text-muted">{school.trust}</p>
          </Reveal>
        </Container>
      </section>

      {/* Principal's message (reused) */}
      <PrincipalMessage />
    </>
  );
}
