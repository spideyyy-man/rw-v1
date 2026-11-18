import type { Metadata } from "next";
import { Award } from "lucide-react";
import { achievements, achievementsIntro } from "@/data/achievements";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AchievementCard } from "@/components/shared/AchievementCard";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Celebrating the talent, dedication and achievements of Rightway Matriculation School students across sports, martial arts and academics.",
  alternates: { canonical: "/achievements" },
};

export default function AchievementsPage() {
  // The timeline appears only once the school has confirmed at least one year.
  const dated = achievements.filter((a) => a.year?.trim());

  return (
    <>
      <PageHero
        eyebrow="Achievements"
        title="Celebrating Talent, Dedication and Achievement"
        description={achievementsIntro}
        imageLabel="Student achievements"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Achievements" }]}
      />

      {/* Highlighted achievements (split cards) */}
      <section className="section-pad bg-ivory" aria-labelledby="highlights-heading">
        <Container>
          <SectionHeading
            eyebrow="Highlights"
            id="highlights-heading"
            title="In Sport and in Science"
          />
          <div className="mt-12 flex flex-col gap-10">
            {achievements.map((a) => (
              <Reveal key={a.key} direction="up">
                <AchievementCard achievement={a} layout="split" />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Student recognition */}
      <section className="section-pad bg-white">
        <Container>
          <SectionHeading
            align="center"
            className="mx-auto items-center"
            eyebrow="Student recognition"
            title="Encouraging Every Student to Shine"
            description="We recognise effort, growth and participation — not only results — so every student feels valued."
          />
          <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-3">
            {["Participation", "Dedication", "Excellence"].map((label) => (
              <RevealItem key={label}>
                <div className="flex h-full flex-col items-center gap-3 rounded-[var(--radius-lg)] border border-line bg-ivory p-8 text-center">
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald/10 text-emerald"
                    aria-hidden="true"
                  >
                    <Award className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <h3 className="font-display text-xl text-navy">{label}</h3>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
          <p className="mx-auto mt-8 max-w-xl text-center text-muted">
            Each is recognised and celebrated across the school year.
          </p>
        </Container>
      </section>

      {/* Timeline: shown only when years are confirmed (hidden, not
          "to be confirmed", until then) */}
      {dated.length > 0 ? (
        <section className="section-pad bg-navy-900 text-white">
          <Container>
            <SectionHeading tone="light" eyebrow="Achievement timeline" title="A Record of Progress" />
            <ol className="mt-12 flex flex-col gap-6 border-l border-white/15 pl-6">
              {dated.map((a) => (
                <Reveal as="li" key={a.key} direction="up" className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-gold ring-4 ring-navy-900"
                  />
                  <p className="text-sm font-semibold text-gold-300">{a.year}</p>
                  <h3 className="mt-1 font-display text-lg">{a.title}</h3>
                  <p className="mt-1 text-[0.9375rem] text-on-dark-soft">{a.summary}</p>
                </Reveal>
              ))}
            </ol>
          </Container>
        </section>
      ) : (
        <div hidden data-awaiting="Year, competition and recognition for each achievement" />
      )}
    </>
  );
}
