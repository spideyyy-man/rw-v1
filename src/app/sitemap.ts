import type { MetadataRoute } from "next";

const BASE = "https://rightwayislamicschool.com";

const routes = [
  "",
  "/about",
  "/academics",
  "/facilities",
  "/achievements",
  "/gallery",
  "/admissions",
  "/contact",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return routes.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
