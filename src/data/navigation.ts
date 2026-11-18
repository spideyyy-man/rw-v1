import type { Route } from "next";

export type NavChild = { label: string; href: Route; description?: string };
export type NavItem = {
  label: string;
  href: Route;
  children?: NavChild[];
};

export const navigation: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    href: "/about",
    children: [
      { label: "Our Story", href: "/about", description: "Vision, mission and philosophy" },
      { label: "Principal's Message", href: "/about#principal", description: "A word from our Principal" },
    ],
  },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "Learning Approach", href: "/academics", description: "How we teach" },
      { label: "Islamic Studies", href: "/academics#islamic", description: "Faith and moral values" },
    ],
  },
  {
    label: "Facilities & ECA",
    href: "/facilities",
    children: [
      { label: "Sports & Martial Arts", href: "/facilities#sports", description: "Silambam, Karate and more" },
      { label: "Arts & Creativity", href: "/facilities#arts", description: "Creative development" },
    ],
  },
  { label: "Achievements", href: "/achievements" },
  { label: "Gallery", href: "/gallery" },
  { label: "Admissions", href: "/admissions" },
  { label: "Contact Us", href: "/contact" },
];

export const footerNav = {
  explore: [
    { label: "Home", href: "/" as Route },
    { label: "About Us", href: "/about" as Route },
    { label: "Admissions", href: "/admissions" as Route },
    { label: "Contact Us", href: "/contact" as Route },
  ],
  academics: [
    { label: "Academics", href: "/academics" as Route },
    { label: "Facilities & ECA", href: "/facilities" as Route },
    { label: "Achievements", href: "/achievements" as Route },
    { label: "Gallery", href: "/gallery" as Route },
  ],
};
