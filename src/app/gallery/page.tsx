import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { GalleryGrid } from "@/components/shared/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Life at Rightway Matriculation School — campus, classrooms, sports, cultural activities, celebrations and student life.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Life at Rightway"
        description="Explore moments from campus life, classrooms, sports, cultural activities and celebrations. Filter by category and tap any image to view it."
        imageLabel="Campus gallery"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
      />

      <section className="section-pad bg-ivory">
        <Container>
          <GalleryGrid showFilters />
        </Container>
      </section>
    </>
  );
}
