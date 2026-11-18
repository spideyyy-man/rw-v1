import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EnquiryForm } from "@/components/shared/EnquiryForm";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { ContactDetails } from "@/components/shared/ContactDetails";
import { Reveal } from "@/components/shared/Reveal";
import { directionsHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Rightway Matriculation School, Avaniyapuram, Madurai. Address, phone, WhatsApp, email, school hours, map and enquiry form.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd Love to Hear From You"
        description="Have a question about admissions, academics or campus life? Call, message or visit; the school office will be glad to help."
        imageLabel="School reception"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <section className="section-pad bg-ivory">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          {/* Details */}
          <div className="flex flex-col gap-8">
            <SectionHeading eyebrow="Get in touch" title="School Details" />
            <Reveal direction="up">
              <ContactDetails />
            </Reveal>
          </div>

          {/* Form */}
          <Reveal direction="up" delay={0.1}>
            <div
              id="enquiry"
              className="rounded-[var(--radius-lg)] border border-line bg-white p-5 shadow-soft sm:p-8"
            >
              <h2 className="font-display type-h3 text-navy">Admission Enquiry</h2>
              <div className="mt-4">
                <EnquiryForm />
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Map */}
      <section className="bg-ivory pb-16 md:pb-24" aria-labelledby="map-heading">
        <Container>
          <SectionHeading eyebrow="Find us" id="map-heading" title="Our Location" className="mb-8" />
          <Reveal direction="up">
            <MapEmbed className="h-[26rem]" />
            <p className="mt-4">
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-semibold text-emerald underline underline-offset-4"
              >
                Get directions
              </a>
            </p>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
