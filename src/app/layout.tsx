import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { school } from "@/data/school";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ActionBar } from "@/components/layout/ActionBar";
import { PageTransition } from "@/components/layout/PageTransition";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

const SITE_URL = "https://rightwayislamicschool.com";

// viewport-fit=cover lets the phone action bar clear the iPhone home bar
// (env(safe-area-inset-bottom)); resizes-content makes the on-screen
// keyboard shrink the layout instead of covering the form.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#0b1424",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${school.name} | Madurai`,
    template: `%s | ${school.name}`,
  },
  description:
    "Rightway Matriculation School, Madurai — where academic excellence, Islamic values and holistic development come together to shape well-rounded students from LKG to Class X.",
  keywords: [
    "Rightway Matriculation School",
    "Madurai school",
    "Avaniyapuram school",
    "matriculation school Madurai",
    "Islamic values education",
  ],
  authors: [{ name: school.trust }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: school.name,
    title: `${school.name} | Madurai`,
    description:
      "Building Knowledge. Nurturing Values. Shaping Futures. A premium learning environment in Avaniyapuram, Madurai.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${school.name} | Madurai`,
    description:
      "Building Knowledge. Nurturing Values. Shaping Futures.",
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: school.name,
  url: SITE_URL,
  email: school.contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Flat No. 93, 94, 95, Rightway 2nd Street, Nethaji Nagar",
    addressLocality: "Avaniyapuram, Madurai",
    addressRegion: "Tamil Nadu",
    postalCode: "625012",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main"
          className="tone-dark sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <Header />
        <PageTransition>{children}</PageTransition>
        <Footer />
        <ActionBar />
      </body>
    </html>
  );
}
