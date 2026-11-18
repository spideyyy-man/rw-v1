import type { Metadata } from "next";
import { facilities, type Facility } from "@/data/facilities";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { FacilityCard } from "@/components/shared/FacilityCard";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Facilities & ECA",
  description:
    "Sports, martial arts, gymnastics, arts and co-curricular activities at Rightway Matriculation School help students discover talents and build confidence.",
  alternates: { canonical: "/facilities" },
};

// The two detail sections, by category: sport (incl. martial arts), then the rest.
const isSport = (f: Facility) => f.category === "Sports" || f.category === "Martial Arts";

function DetailRow({
  facility,
  index,
}: {
  facility: Facility;
  index: number;
}) {
  const flip = index % 2 === 1;
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <Reveal
        direction={flip ? "left" : "right"}
        className={cn(flip && "lg:order-2")}
      >
        <ImagePlaceholder
          label={facility.image}
          tone={facility.category === "Creative" ? "gold" : "emerald"}
          ratio="wide"
        />
      </Reveal>
      <div className={cn(flip && "lg:order-1")}>
        <p className="text-sm font-semibold text-emerald">{facility.category}</p>
        <h3 className="mt-2 font-display type-h3 text-navy">{facility.title}</h3>
        <p className="mt-4 text-pretty leading-relaxed text-muted">
          {facility.description}
        </p>
      </div>
    </div>
  );
}

export default function FacilitiesPage() {
  const sports = facilities.filter(isSport);
  const creative = facilities.filter((f) => !isSport(f));

  return (
    <>
      <PageHero
        eyebrow="Facilities & ECA"
        title="Discover. Participate. Excel."
        description="We believe every student has unique talents. Our co-curricular activities provide opportunities to discover abilities, build confidence and develop essential life skills."
        imageLabel="Sports and activities"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Facilities & ECA" }]}
      />

      {/* Overview grid */}
      <section className="section-pad bg-ivory">
        <Container>
          <SectionHeading
            eyebrow="At a glance"
            title="Where Talents Take Shape"
            description="A clear distinction between sporting pursuits and creative activities — each with its own space to grow."
          />
          <RevealGroup
            className="mt-12 grid auto-rows-[15rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            stagger={0.07}
          >
            {facilities.map((f) => (
              <RevealItem key={f.key}>
                <FacilityCard facility={f} className="h-full" />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Sports & martial arts detail */}
      <section id="sports" className="section-pad bg-white">
        <Container>
          <SectionHeading
            eyebrow="Sports & martial arts"
            title="Strength, Discipline & Teamwork"
            description="Physical activity builds focus, resilience and a healthy, confident body."
          />
          <div className="mt-14 flex flex-col gap-16">
            {sports.map((f, i) => (
              <DetailRow key={f.key} facility={f} index={i} />
            ))}
          </div>
        </Container>
      </section>

      {/* Arts & creativity detail */}
      <section id="arts" className="section-pad bg-ivory">
        <Container>
          <SectionHeading
            eyebrow="Arts & co-curricular"
            title="Creativity & Life Skills"
            description="Beyond sport, students explore creativity and essential life skills that shape well-rounded individuals."
          />
          <div className="mt-14 flex flex-col gap-16">
            {creative.map((f, i) => (
              <DetailRow key={f.key} facility={f} index={i} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
