import type { Metadata } from "next";
import { Lightbulb, Users, Compass, BookOpen, MessageCircle, Phone } from "lucide-react";
import { academicStages } from "@/data/school";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { AnchorButton } from "@/components/shared/Button";
import { phoneHref, phoneLabel, whatsappAsk } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Academics at Rightway Matriculation School — structured learning from LKG to Class X, guided by attentive teachers and strong values.",
  alternates: { canonical: "/academics" },
};

const methodology = [
  { icon: Lightbulb, title: "Curiosity-led learning", body: "Lessons that encourage questions, exploration and understanding over rote memorisation." },
  { icon: Users, title: "Attentive teacher guidance", body: "Teachers who know their students and support individual growth and confidence." },
  { icon: Compass, title: "Values in every subject", body: "Discipline, responsibility and compassion woven through everyday learning." },
];

export default function AcademicsPage() {
  return (
    <>
      <PageHero
        eyebrow="Academics"
        title="Strong Foundations for Lifelong Learning"
        description="From the first years of kindergarten to the secondary stage, our learning is structured, supportive and designed to help every student grow."
        imageLabel="Classroom learning"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academics" }]}
      />

      {/* Learning philosophy */}
      <section className="section-pad bg-ivory">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Learning approach"
              title="Learning That Builds Understanding"
              description="We focus on strong foundations, steady progress and the confidence to learn independently — supported by teachers who care."
            />
          </div>
          <Reveal direction="left">
            <ImagePlaceholder label="Students learning" tone="emerald" ratio="wide" />
          </Reveal>
        </Container>
      </section>

      {/* Stages */}
      <section className="section-pad bg-white">
        <Container>
          <SectionHeading
            eyebrow="Academic stages"
            title="A Clear Path from LKG to Class X"
            description="Each stage is designed around how children learn and grow at that age."
          />
          <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {academicStages.map((s) => (
              <RevealItem key={s.key}>
                <article className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-ivory p-6">
                  <p className="text-sm font-semibold text-emerald">{s.level}</p>
                  <h3 className="mt-2 font-display text-xl text-navy">{s.title}</h3>
                  <p className="mt-1 text-[0.9375rem] font-semibold text-gold-ink">{s.classes}</p>
                  <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">{s.body}</p>
                </article>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Methodology */}
      <section className="section-pad bg-navy-900 text-white">
        <Container>
          <SectionHeading
            tone="light"
            eyebrow="Teaching methodology"
            title="How We Teach"
            description="Our classrooms balance structure with curiosity, so students build knowledge and the confidence to use it."
          />
          <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
            {methodology.map(({ icon: Icon, title, body }) => (
              <RevealItem key={title}>
                <article className="h-full rounded-[var(--radius-lg)] border border-white/10 bg-white/5 p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-gold/15 text-gold-300" aria-hidden="true">
                    <Icon className="h-6 w-6" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-5 font-display text-lg">{title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-on-dark-soft">{body}</p>
                </article>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Islamic studies */}
      <section id="islamic" className="section-pad bg-ivory">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right" className="order-2 lg:order-1">
            <ImagePlaceholder label="Islamic studies" tone="emerald" ratio="wide" />
          </Reveal>
          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Islamic studies"
              title="Faith, Discipline & Moral Values"
              description="Islamic education at Rightway nurtures faith, discipline, compassion and ethical responsibility, complementing academic learning."
            />
            {/* Awaiting the school: Islamic studies programme details.
                Hidden until supplied (never "will be published"). */}
            <div hidden data-awaiting="Islamic studies programme details" />
          </div>
        </Container>
      </section>

      {/* Subjects and syllabus: an answer and a route, not "details to come" */}
      <section className="section-pad bg-white" aria-labelledby="syllabus-heading">
        <Container>
          <div className="mx-auto max-w-3xl rounded-[var(--radius-lg)] border border-line bg-ivory p-6 text-center shadow-soft sm:p-8">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald/10 text-emerald" aria-hidden="true">
              <BookOpen className="h-6 w-6" />
            </span>
            <h2 id="syllabus-heading" className="mt-5 font-display type-h3 text-navy">
              Questions about subjects or syllabus?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-muted">
              Ask the school office about the subjects and syllabus for your
              child&apos;s class.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <AnchorButton
                href={whatsappAsk("I would like to know the subjects and syllabus for Class:")}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Ask on WhatsApp
              </AnchorButton>
              <AnchorButton href={phoneHref} variant="ghost">
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call {phoneLabel}
              </AnchorButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
