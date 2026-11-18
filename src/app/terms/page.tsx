import type { Metadata } from "next";
import { school } from "@/data/school";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { emailHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms and conditions for ${school.name}.`,
  alternates: { canonical: "/terms" },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms & Conditions"
        imageLabel="Terms"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
      />
      <section className="section-pad bg-ivory">
        <Container className="max-w-3xl">
          <p className="border-l-2 border-gold pl-4 text-sm text-muted">
            Draft terms, awaiting the school&apos;s review and approval.
          </p>
          <div className="mt-8 flex flex-col gap-8 text-pretty leading-relaxed text-ink">
            <p>
              By using this website, you agree to use it for lawful, informational
              purposes. Content on this site is provided for general information about{" "}
              {school.name} and may be updated at any time.
            </p>
            <div>
              <h2 className="font-display type-h3 text-navy">Accuracy of information</h2>
              <p className="mt-2 text-muted">
                For admissions, fees and timings, the school office is the
                authoritative source. Please contact the office before making a
                decision.
              </p>
            </div>
            <div>
              <h2 className="font-display type-h3 text-navy">Contact</h2>
              <p className="mt-2 text-muted">
                Questions about these terms can be sent to{" "}
                <a href={emailHref} className="break-all font-medium text-emerald underline underline-offset-4">
                  {school.contact.email}
                </a>
                .
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
