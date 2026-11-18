import Link from "next/link";
import type { Route } from "next";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "gold";
type Size = "sm" | "md" | "lg";

/**
 * States: hover (fine pointers only: Tailwind v4 gates hover to
 * (hover: hover)), focus-visible (global 3px ring, gold on dark grounds),
 * active (1px press), disabled (dimmed, not clickable). Labels wrap on
 * narrow screens instead of clipping.
 */
const base =
  "group inline-flex items-center justify-center gap-2 rounded-full text-center font-semibold leading-tight transition-[background-color,box-shadow,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-px disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-emerald text-white hover:bg-emerald-700 shadow-[0_10px_30px_-10px_rgba(23,107,80,0.7)] hover:shadow-[0_16px_40px_-12px_rgba(23,107,80,0.8)]",
  secondary:
    "bg-white/10 text-white ring-1 ring-inset ring-white/50 backdrop-blur-sm hover:bg-white/20",
  gold: "bg-gold text-navy hover:bg-gold-300 shadow-[0_10px_30px_-12px_rgba(200,164,93,0.8)]",
  ghost: "bg-white/60 text-navy ring-1 ring-inset ring-field hover:bg-white hover:ring-navy",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 py-2 text-sm",
  md: "min-h-12 px-6 py-3 text-[0.95rem]",
  lg: "min-h-14 px-7 py-3.5 text-base",
};

type StyleProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  withArrow?: boolean;
  children: React.ReactNode;
};

function Inner({
  children,
  withArrow,
}: {
  children: React.ReactNode;
  withArrow?: boolean;
}) {
  return (
    <>
      {children}
      {withArrow && (
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </>
  );
}

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type LinkButtonProps = StyleProps & {
  href: Route;
} & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">;

type NativeButtonProps = StyleProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

type AnchorButtonProps = StyleProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
  };

export function LinkButton({
  children,
  variant = "primary",
  size = "md",
  className,
  withArrow,
  href,
  ...rest
}: LinkButtonProps) {
  return (
    <Link href={href} className={buttonClasses({ variant, size, className })} {...rest}>
      <Inner withArrow={withArrow}>{children}</Inner>
    </Link>
  );
}

/** For links that leave the site or open an app: tel:, wa.me, maps, mailto. */
export function AnchorButton({
  children,
  variant = "primary",
  size = "md",
  className,
  withArrow,
  href,
  ...rest
}: AnchorButtonProps) {
  return (
    <a href={href} className={buttonClasses({ variant, size, className })} {...rest}>
      <Inner withArrow={withArrow}>{children}</Inner>
    </a>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  withArrow,
  ...rest
}: NativeButtonProps) {
  return (
    <button className={buttonClasses({ variant, size, className })} {...rest}>
      <Inner withArrow={withArrow}>{children}</Inner>
    </button>
  );
}
