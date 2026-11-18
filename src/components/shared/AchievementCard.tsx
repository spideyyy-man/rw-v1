import type { Achievement } from "@/data/achievements";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { cn } from "@/lib/utils";

/**
 * Achievement card. Detail fields (competition, year, recognition) appear
 * only once the school has supplied them: no "To be confirmed" chips on
 * the public page. Student names are not part of the data at all
 * (children's privacy).
 */
export function AchievementCard({
  achievement,
  layout = "stack",
  headingLevel = "h3",
}: {
  achievement: Achievement;
  layout?: "stack" | "split";
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const details = [
    { label: "Competition", value: achievement.competition },
    { label: "Year", value: achievement.year },
    { label: "Recognition", value: achievement.award },
  ].filter((d) => d.value?.trim());

  return (
    <article
      className={cn(
        "group h-full overflow-hidden rounded-[var(--radius-lg)] border border-line bg-white shadow-soft transition-shadow duration-300 hover:shadow-card",
        layout === "split" && "md:grid md:grid-cols-2",
      )}
    >
      <div className="relative overflow-hidden bg-navy-900">
        <div className="h-full transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
          <ImagePlaceholder
            label={achievement.image}
            tone="emerald"
            ratio={layout === "split" ? "wide" : "video"}
            rounded="rounded-none"
            className={layout === "split" ? "md:h-full" : undefined}
          />
        </div>
        <p className="absolute left-4 top-4 rounded-full bg-navy px-3 py-1 text-sm font-medium text-white">
          {achievement.category}
        </p>
      </div>

      <div className="flex flex-col p-6 md:p-7">
        <Heading className="font-display type-h3 text-navy">{achievement.title}</Heading>
        <p className="mt-3 text-pretty leading-relaxed text-muted">{achievement.summary}</p>
        {details.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
            {details.map((d) => (
              <div key={d.label}>
                <dt className="text-sm text-muted">{d.label}</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-medium text-navy">{d.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
}
