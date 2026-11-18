import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "navy" | "emerald" | "gold" | "ivory";
type Ratio = "video" | "square" | "portrait" | "wide" | "tall";

const tones: Record<Tone, string> = {
  navy: "from-navy-800 to-navy-900 text-on-dark-soft",
  emerald: "from-emerald-700 to-navy-900 text-on-dark-soft",
  gold: "from-[#6e5826] to-navy-900 text-on-dark-soft",
  ivory: "from-[#f1efe8] to-[#e4e1d6] text-muted",
};
const ratios: Record<Ratio, string> = {
  video: "aspect-video",
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  wide: "aspect-[16/10]",
  tall: "aspect-[4/5]",
};

/**
 * Labelled, professional image placeholder.
 * NO real/stock photos are used — these clearly mark where the
 * school's own photographs will be dropped in later.
 *
 * `decorative` draws only the texture (no icon, no label): use it behind
 * text, such as page-title bands, so a label never prints through a heading.
 * No looping shimmer: on a placeholder it reads as "still loading".
 */
export function ImagePlaceholder({
  label,
  className,
  tone = "navy",
  ratio,
  rounded = "rounded-[var(--radius-lg)]",
  decorative = false,
}: {
  label: string;
  className?: string;
  tone?: Tone;
  ratio?: Ratio;
  rounded?: string;
  decorative?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-gradient-to-br",
        tones[tone],
        ratio && ratios[ratio],
        rounded,
        className,
      )}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `Placeholder for a photo: ${label}` })}
    >
      {/* subtle grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {!decorative && (
        <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
          <ImageIcon className="h-6 w-6 opacity-80" strokeWidth={1.5} aria-hidden="true" />
          <span className="text-sm font-medium">{label}</span>
        </div>
      )}
    </div>
  );
}
