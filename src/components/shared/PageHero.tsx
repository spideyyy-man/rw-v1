import type { Route } from "next";
import { Breadcrumbs } from "./Breadcrumbs";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { Container } from "./Container";

/**
 * Shared inner-page title band. A solid navy ground (so the dark header
 * above it and the white text on it are guaranteed contrast), a quiet
 * texture where the school's photograph will go, and no entrance
 * animation: the page title is readable on first paint.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  imageLabel,
  breadcrumbs,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  imageLabel: string;
  breadcrumbs: { label: string; href?: Route }[];
}) {
  return (
    <section className="relative isolate overflow-clip bg-navy-900 pt-[calc(var(--header-h)+2rem)] pb-14 md:pt-[calc(var(--header-h)+2.5rem)] md:pb-20">
      {/* Background texture (the school's photograph goes here) + overlays.
          Decorative only: no label, so nothing prints through the title. */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <ImagePlaceholder
          label={imageLabel}
          tone="navy"
          rounded="rounded-none"
          className="h-full w-full"
          decorative
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/85 to-navy-900/55" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(60% 80% at 15% 0%, rgba(23,107,80,0.45), transparent 60%)",
          }}
        />
      </div>

      <Container>
        <Breadcrumbs items={breadcrumbs} tone="light" />
        <div className="mt-5 max-w-3xl">
          <p className="eyebrow rule-gold text-gold-300">{eyebrow}</p>
          <h1 className="mt-4 font-display type-hero text-balance text-white">{title}</h1>
          {description && (
            <p className="mt-5 max-w-2xl type-lead text-pretty text-on-dark-soft">{description}</p>
          )}
        </div>
      </Container>
    </section>
  );
}
