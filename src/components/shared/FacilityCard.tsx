import type { Facility } from "@/data/facilities";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { cn } from "@/lib/utils";

const categoryTone: Record<Facility["category"], "navy" | "emerald" | "gold"> = {
  Sports: "navy",
  "Martial Arts": "emerald",
  Creative: "gold",
  "Co-Curricular": "navy",
};

/**
 * Facility tile. The summary is always shown (it used to appear only on
 * hover, so phone visitors never saw it). The card has its own navy
 * ground under the picture, so its white text never depends on what
 * loads behind it.
 */
export function FacilityCard({
  facility,
  className,
}: {
  facility: Facility;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group relative flex min-h-[15rem] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] bg-navy-900 shadow-soft",
        className,
      )}
    >
      {/* Image placeholder with a gentle hover zoom (fine pointers only) */}
      <div className="absolute inset-0 transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
        <ImagePlaceholder
          label={facility.image}
          tone={categoryTone[facility.category]}
          rounded="rounded-none"
          className="h-full w-full items-start pt-8"
        />
      </div>
      {/* Measured scrim: the text sits on navy at 90% at the bottom */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/70 to-transparent"
      />

      <div className="relative z-10 p-6">
        <p className="inline-block rounded-full bg-navy-900 px-3 py-1 text-sm font-medium text-gold-300 ring-1 ring-inset ring-white/20">
          {facility.category}
        </p>
        <h3 className="mt-3 font-display text-xl text-white">{facility.title}</h3>
        <p className="mt-1 text-sm text-on-dark-soft">{facility.summary}</p>
      </div>
    </article>
  );
}
