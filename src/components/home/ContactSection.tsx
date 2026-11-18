import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EnquiryForm } from "@/components/shared/EnquiryForm";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { ContactDetails } from "@/components/shared/ContactDetails";
import { Reveal } from "@/components/shared/Reveal";

export function ContactSection() {
  return (
    <section id="contact" className="section-pad bg-white" aria-labelledby="contact-heading">
      <Container>
        <SectionHeading
          eyebrow="Contact"
          id="contact-heading"
          title="We'd Love to Hear From You."
          description="Have a question about admissions, academics or campus life? Call, message or visit; the school office will be glad to help."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Details + map */}
          <Reveal direction="up" className="flex flex-col gap-6">
            <ContactDetails />
            <MapEmbed className="h-64" />
          </Reveal>

          {/* Form */}
          <Reveal direction="up" delay={0.1}>
            <div className="rounded-[var(--radius-lg)] border border-line bg-ivory p-5 shadow-soft sm:p-8">
              <h3 className="font-display type-h3 text-navy">Admission Enquiry</h3>
              <div className="mt-4">
                <EnquiryForm />
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
