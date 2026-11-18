import type { Metadata } from "next";
import { school } from "@/data/school";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { emailHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${school.name}.`,
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        imageLabel="Privacy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />
      <section className="section-pad bg-ivory">
        <Container className="max-w-3xl">
          <p className="border-l-2 border-gold pl-4 text-sm text-muted">
            Draft notice, awaiting the school&apos;s review and approval.
          </p>
          <div className="mt-8 flex flex-col gap-8 text-pretty leading-relaxed text-ink">
            <p>
              {school.name} respects the privacy of visitors to this website. Any
              information you send through the enquiry form is used only to respond
              to your enquiry and is not shared with third parties.
            </p>
            <div>
              <h2 className="font-display type-h3 text-navy">Information we collect</h2>
              <p className="mt-2 text-muted">
                Only what you type into the enquiry form: your name and mobile
                number, and if you choose, the class you are asking about, your email
                and your question. We use it solely to answer your enquiry.
              </p>
            </div>
            <div>
              <h2 className="font-display type-h3 text-navy">How your enquiry reaches the school</h2>
              <p className="mt-2 text-muted">
                This website does not store your enquiry on a server. When you press
                &ldquo;Send on WhatsApp&rdquo;, WhatsApp opens on your device with your
                message written out, and it reaches the school office only when you
                press Send there. WhatsApp&apos;s own privacy policy applies to that
                delivery. If you choose email instead, your email app sends it.
              </p>
              <p className="mt-3 text-muted">
                While you type, a draft is kept in your browser for this tab only, so
                a reload does not lose it. It is removed when you send the enquiry or
                close the tab.
              </p>
            </div>
            <div>
              <h2 className="font-display type-h3 text-navy">Contact</h2>
              <p className="mt-2 text-muted">
                For any privacy-related questions, contact us at{" "}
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
