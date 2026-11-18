import { cn } from "@/lib/utils";

/**
 * Brand wordmark used as an easily-replaceable PLACEHOLDER logo.
 * The real school logo (an SVG/PNG) should be dropped into
 * /public/images/logo and swapped in here, preserving proportions.
 *
 * Colours intentionally retain the original logo red (#E50914) and
 * blue (#1515D9) alongside the navy/gold system.
 *
 * Text colours are solid and measured: on the dark header/footer the
 * name is white and the sub-line #C9D1DD (12:1 on navy-900); on light
 * grounds navy and #5A6477 (5.7:1 on ivory). Smallest text 14px.
 */
export function Logo({
  className,
  variant = "dark",
}: {
  className?: string;
  /** "dark" for light backgrounds, "light" for dark headers/footers. */
  variant?: "dark" | "light";
}) {
  const primary = variant === "light" ? "#FFFFFF" : "#101D35";
  const sub = variant === "light" ? "#C9D1DD" : "#5A6477";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {/* Emblem placeholder — replace with the real logo mark */}
      <svg viewBox="0 0 48 48" className="h-10 w-10 shrink-0" aria-hidden="true" focusable="false">
        <rect x="1" y="1" width="46" height="46" rx="12" fill="#101D35" />
        {variant === "light" && (
          <rect x="1.5" y="1.5" width="45" height="45" rx="11.5" fill="none" stroke="rgba(220,195,141,0.45)" />
        )}
        <path d="M14 32V16h8.2c3.4 0 5.6 1.9 5.6 5 0 2.3-1.2 3.9-3.2 4.6L29 32h-4.3l-3-5.8H18V32h-4z" fill="#C8A45D" />
        <path d="M18 23h3.8c1.3 0 2.1-.7 2.1-1.9 0-1.2-.8-1.9-2.1-1.9H18V23z" fill="#101D35" />
        <circle cx="34" cy="16" r="3" fill="#E50914" />
        <circle cx="34" cy="24" r="3" fill="#1515D9" />
        <circle cx="34" cy="32" r="3" fill="#176B50" />
      </svg>
      <span className="flex flex-col">
        <span
          className="font-display text-[1.25rem] font-semibold leading-none tracking-tight"
          style={{ color: primary }}
        >
          Rightway
        </span>
        <span className="mt-1 text-[0.875rem] font-medium leading-none" style={{ color: sub }}>
          Matriculation School
        </span>
      </span>
    </span>
  );
}
