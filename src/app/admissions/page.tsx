import type { Metadata } from "next";
import { Wallet, Users, MessageCircle, Phone } from "lucide-react";
import { admissionSteps, admissionFaqs } from "@/data/admissions";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Accordion } from "@/components/shared/Accordion";
import { EnquiryForm } from "@/components/shared/EnquiryForm";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { phoneHref, phoneLabel, whatsappAsk } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "Admission enquiry for Rightway Matriculation School, Madurai. Send your details on WhatsApp or call the school office, and the school will guide you through the next steps.",
  alternates: { canonical: "/admissions" },
};

/**
 * Answers the two questions parents ask before enquiring (fees, which
 * class) with what is true today, the office tells you, and a one-tap
 * route to ask. Replace the body with the real detail once supplied.
 */
function AskCard({
  icon: Icon,
  title,
  body,
  question,
}: {
  icon: typeof Wallet;
  title: string;
  body: string;
  question: string;
}) {
  return (
    <div className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-white p-6 shadow-soft sm:p-7">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-emerald/10 text-emerald"
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-5 font-display type-h3 text-navy">{title}</h3>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{body}</p>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
        <a
          href={whatsappAsk(question)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-emerald underline underline-offset-4"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Ask on WhatsApp
        </a>
        <a
          href={phoneHref}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-emerald underline underline-offset-4"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {phoneLabel}
        </a>
      </div>
    </div>
  );
}

export default function AdmissionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Admissions"
        title="Begin Your Child's Journey With Us"
        description="Discover an educational environment where knowledge, values and personal development go hand in hand. Start with a simple enquiry below."
        imageLabel="Admissions"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Admissions" }]}
      />

      {/* Procedure */}
      <section className="section-pad bg-ivory">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title="Admission Procedure"
            description="A simple, guided process. The school office helps you at each step."
          />
          <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {admissionSteps.map((s) => (
              <RevealItem key={s.step}>
                <div className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-white p-6 shadow-soft">
                  <span className="font-display text-3xl font-semibold text-gold-ink" aria-hidden="true">
                    {s.step}
                  </span>
                  <h3 className="mt-3 font-display text-xl text-navy">
                    <span className="sr-only">Step {Number(s.step)}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{s.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* The two questions parents ask first */}
      <section className="section-pad bg-white" aria-labelledby="before-heading">
        <Container>
          <SectionHeading
            eyebrow="Before you enquire"
            id="before-heading"
            title="Fees and the Right Class"
          />
          <RevealGroup className="mt-10 grid gap-6 md:grid-cols-2">
            <RevealItem>
              <AskCard
                icon={Wallet}
                title="Fees"
                body="The school office shares the current fee details directly. Ask on WhatsApp or call, and mention the class you are asking about."
                question="could you share the fee details for admission?"
              />
            </RevealItem>
            <RevealItem>
              <AskCard
                icon={Users}
                title="Which class fits my child?"
                body="Tell the office your child's date of birth and the class they are in now. The office will tell you which class to apply for."
                question="which class should my child apply for? My child's date of birth is:"
              />
            </RevealItem>
          </RevealGroup>
        </Container>
      </section>

      {/* Enquiry form */}
      <section id="enquiry" className="section-pad bg-ivory" aria-labelledby="enquiry-heading">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <SectionHeading
            eyebrow="Admission enquiry"
            id="enquiry-heading"
            title="Send Us Your Details"
            description="Two details are enough to start. Your message opens in WhatsApp, ready to send to the school office."
          />
          <Reveal direction="up">
            <div className="rounded-[var(--radius-lg)] border border-line bg-white p-5 shadow-soft sm:p-8">
              <EnquiryForm />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* FAQ */}
      <section className="section-pad bg-white">
        <Container className="max-w-3xl">
          <SectionHeading
            align="center"
            className="mx-auto items-center"
            eyebrow="Questions"
            title="Frequently Asked Questions"
          />
          <div className="mt-10">
            <Accordion items={admissionFaqs} />
          </div>
        </Container>
      </section>
    </>
  );
}
