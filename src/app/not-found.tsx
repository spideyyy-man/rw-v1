import { LinkButton } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center bg-navy-900 pt-[var(--header-h)] text-white">
      <Container className="text-center">
        <p className="font-display text-7xl font-semibold text-gold-300" aria-hidden="true">404</p>
        <h1 className="mt-4 font-display type-h2">Page Not Found</h1>
        <p className="mx-auto mt-4 max-w-md text-on-dark-soft">
          The page you are looking for doesn&apos;t exist or may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton href="/" variant="gold" withArrow>
            Back to Home
          </LinkButton>
          <LinkButton href="/contact" variant="secondary">
            Contact Us
          </LinkButton>
        </div>
      </Container>
    </section>
  );
}
