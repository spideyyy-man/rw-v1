import { achievements } from "@/data/achievements";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/shared/Button";
import { AchievementCard } from "@/components/shared/AchievementCard";
import { RevealGroup, RevealItem, Reveal } from "@/components/shared/Reveal";

export function AchievementsPreview() {
  return (
    <section className="section-pad bg-white" aria-labelledby="achievements-heading">
      <Container>
        <SectionHeading
          align="center"
          className="mx-auto items-center"
          eyebrow="Achievements"
          title={
            <span id="achievements-heading">
              Celebrating Talent, Dedication and Achievement.
            </span>
          }
          description="Our students are encouraged to explore their abilities, participate in competitions and pursue excellence beyond the classroom."
        />

        <RevealGroup className="mt-14 grid gap-6 md:grid-cols-3" stagger={0.1}>
          {achievements.map((a) => (
            <RevealItem key={a.key}>
              <AchievementCard achievement={a} />
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal direction="up" className="mt-10 flex justify-center">
          <LinkButton href="/achievements" variant="ghost" withArrow>
            View All Achievements
          </LinkButton>
        </Reveal>
      </Container>
    </section>
  );
}
