import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

/**
 * Section heading: optional label (gold rule + sentence-case text), the
 * heading, an optional lead paragraph.
 *
 * Sizes use the type-* utilities. (They were text-h2 / text-lead, which the
 * cn() merger treated as colours and silently dropped, so every section
 * heading on the site rendered at body size.)
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  className,
  as = "h2",
  id,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
}) {
  const Tag = as;
  const headingColor = tone === "light" ? "text-white" : "text-navy";
  const descColor = tone === "light" ? "text-on-dark-soft" : "text-muted";
  const eyebrowColor = tone === "light" ? "text-gold-300" : "text-emerald";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <Reveal direction="up">
          <p className={cn("eyebrow rule-gold", eyebrowColor)}>{eyebrow}</p>
        </Reveal>
      )}
      <Reveal direction="up" delay={0.05}>
        <Tag
          id={id}
          className={cn(
            "font-display text-balance",
            as === "h1" ? "type-h1" : "type-h2",
            headingColor,
          )}
        >
          {title}
        </Tag>
      </Reveal>
      {description && (
        <Reveal direction="up" delay={0.1}>
          <p
            className={cn(
              "type-lead text-pretty",
              descColor,
              align === "center" ? "max-w-2xl" : "max-w-xl",
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
