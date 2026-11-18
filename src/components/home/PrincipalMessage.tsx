import { Quote } from "lucide-react";
import { school } from "@/data/school";
import { Container } from "@/components/shared/Container";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { Reveal } from "@/components/shared/Reveal";

export function PrincipalMessage() {
  const { principal } = school;
  return (
    <section
      id="principal"
      className="section-pad bg-navy-900 text-white"
      aria-labelledby="principal-heading"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal direction="right" className="relative">
          <ImagePlaceholder label="Principal" tone="emerald" ratio="portrait" />
          <div
            aria-hidden
            className="absolute -bottom-5 -right-5 -z-10 h-28 w-28 rounded-[var(--radius-lg)] bg-gold/25"
          />
        </Reveal>

        <div>
          <Reveal direction="up">
            <p className="eyebrow rule-gold text-gold-300">Leadership</p>
          </Reveal>
          <Reveal direction="up" delay={0.05}>
            <h2 id="principal-heading" className="mt-4 font-display type-h2">
              A Message from Our Principal.
            </h2>
          </Reveal>

          <Reveal direction="up" delay={0.1}>
            <Quote className="mt-6 h-9 w-9 text-gold-300" aria-hidden="true" />
          </Reveal>

          <div className="mt-4 max-w-[62ch] space-y-4 text-[1.0625rem] text-on-dark-soft">
            {principal.message.slice(0, 3).map((para, i) => (
              <Reveal key={i} direction="up" delay={0.12 + i * 0.05}>
                <p className="text-pretty leading-relaxed">{para}</p>
              </Reveal>
            ))}
          </div>

          <Reveal direction="up" delay={0.3}>
            <div className="mt-7 flex items-center gap-4">
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              <div>
                <p className="font-display text-lg">{principal.name}</p>
                <p className="text-sm text-on-dark-muted">{principal.designation}</p>
              </div>
            </div>
          </Reveal>

          {principal.isTemporary && (
            <Reveal direction="up" delay={0.35}>
              {/* Honest, plain-language status until the Principal approves the text. */}
              <p className="mt-6 max-w-[62ch] border-l-2 border-gold/60 pl-4 text-sm text-on-dark-muted">
                This message is a draft awaiting the Principal&apos;s approval.
              </p>
            </Reveal>
          )}
        </div>
      </Container>
    </section>
  );
}
