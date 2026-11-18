import { facilities } from "@/data/facilities";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/shared/Button";
import { FacilityCard } from "@/components/shared/FacilityCard";
import { RevealGroup, RevealItem, Reveal } from "@/components/shared/Reveal";

// Asymmetric placement across a 6-column grid (desktop).
const spans = [
  "lg:col-span-3 lg:row-span-2", // silambam (wide + tall)
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-4",
  "lg:col-span-2",
];

export function FacilitiesPreview() {
  return (
    <section className="section-pad bg-ivory" aria-labelledby="facilities-heading">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Facilities & ECA"
            title={<span id="facilities-heading">Discover. Participate. Excel.</span>}
            description="We believe every student has unique talents. Our co-curricular activities provide opportunities to discover abilities, build confidence and develop essential life skills."
          />
          <Reveal direction="up">
            <LinkButton href="/facilities" variant="ghost" withArrow className="shrink-0">
              Explore All Facilities
            </LinkButton>
          </Reveal>
        </div>

        <RevealGroup
          className="mt-12 grid auto-rows-[15rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6"
          stagger={0.08}
        >
          {facilities.map((f, i) => (
            <RevealItem key={f.key} className={spans[i] ?? "lg:col-span-2"}>
              <FacilityCard facility={f} className="h-full" />
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}
