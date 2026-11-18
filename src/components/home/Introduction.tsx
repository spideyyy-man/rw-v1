import { GraduationCap, BookOpenText, HeartHandshake } from "lucide-react";
import { school } from "@/data/school";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { LinkButton } from "@/components/shared/Button";
import { Reveal } from "@/components/shared/Reveal";
import { AFTER_JOURNEY_ID } from "@/lib/anchors";

const highlights = [
  { icon: GraduationCap, label: "Academic learning" },
  { icon: BookOpenText, label: "Islamic values" },
  { icon: HeartHandshake, label: "Character development" },
];

export function Introduction() {
  return (
    <section
      id={AFTER_JOURNEY_ID}
      tabIndex={-1}
      className="section-pad bg-ivory outline-none"
      aria-labelledby="intro-heading"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="About Rightway"
            id="intro-heading"
            title="Education That Goes Beyond Classrooms."
            description={`${school.name} is an educational institution managed by ${school.trust}. Established in ${school.founded} with a vision to provide meaningful education, the school strives to develop students through academics, Islamic studies, moral values and co-curricular experiences.`}
          />

          <Reveal direction="up" delay={0.15}>
            {/* Facts, not buttons: plain list items, no shadow */}
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {highlights.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2 text-[0.9375rem] font-medium text-navy">
                  <Icon className="h-5 w-5 text-emerald" strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal direction="up" delay={0.2}>
            <div className="mt-9">
              <LinkButton href="/about" variant="ghost" withArrow>
                About the School
              </LinkButton>
            </div>
          </Reveal>
        </div>

        {/* Image + floating stat card */}
        <Reveal direction="left" className="relative">
          <ImagePlaceholder label="Campus life" tone="emerald" ratio="wide" />
          <div className="absolute -bottom-6 -left-4 w-56 rounded-[var(--radius-md)] border border-line bg-white p-5 shadow-card sm:-left-6">
            <p className="font-display text-3xl font-semibold text-emerald">{school.stats.students.figure}</p>
            <p className="mt-1 text-sm text-muted">Students learning and growing with us</p>
          </div>
          <div
            aria-hidden="true"
            className="absolute -right-4 -top-4 -z-10 h-24 w-24 rounded-[var(--radius-md)] bg-gold/25"
          />
        </Reveal>
      </Container>
    </section>
  );
}
