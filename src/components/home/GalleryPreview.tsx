import { gallery } from "@/data/gallery";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/shared/Button";
import { GalleryGrid } from "@/components/shared/GalleryGrid";
import { Reveal } from "@/components/shared/Reveal";

export function GalleryPreview() {
  // Show a curated subset on the homepage, no filters.
  const preview = gallery.slice(0, 8);

  return (
    <section className="section-pad bg-ivory" aria-labelledby="gallery-heading">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Gallery"
            title={<span id="gallery-heading">Life at Rightway.</span>}
            description="A glimpse of campus, classrooms, sports, cultural activities and celebrations that shape everyday life at the school."
          />
          <Reveal direction="up">
            <LinkButton href="/gallery" variant="ghost" withArrow className="shrink-0">
              View Full Gallery
            </LinkButton>
          </Reveal>
        </div>

        <div className="mt-12">
          <GalleryGrid items={preview} showFilters={false} />
        </div>
      </Container>
    </section>
  );
}
