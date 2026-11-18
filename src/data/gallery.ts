export type GalleryCategory =
  | "Campus"
  | "Classroom"
  | "Sports"
  | "Cultural Activities"
  | "Celebrations"
  | "Student Activities";

export const galleryCategories: GalleryCategory[] = [
  "Campus",
  "Classroom",
  "Sports",
  "Cultural Activities",
  "Celebrations",
  "Student Activities",
];

export type GalleryItem = {
  id: string;
  category: GalleryCategory;
  caption: string;
  /** Placeholder label; replace with a real image path when available. */
  image: string;
  ratio: "portrait" | "landscape" | "square";
};

// Labelled placeholders — replace `image` with real photo paths later.
export const gallery: GalleryItem[] = [
  { id: "g1", category: "Campus", caption: "School campus entrance", image: "Campus entrance", ratio: "landscape" },
  { id: "g2", category: "Classroom", caption: "Interactive classroom", image: "Classroom learning", ratio: "portrait" },
  { id: "g3", category: "Sports", caption: "Martial arts practice", image: "Martial arts session", ratio: "square" },
  { id: "g4", category: "Celebrations", caption: "Annual day celebration", image: "Celebration event", ratio: "landscape" },
  { id: "g5", category: "Cultural Activities", caption: "Cultural performance", image: "Cultural performance", ratio: "portrait" },
  { id: "g6", category: "Student Activities", caption: "Creative workshop", image: "Student workshop", ratio: "square" },
  { id: "g7", category: "Campus", caption: "Library and reading space", image: "Library space", ratio: "landscape" },
  { id: "g8", category: "Sports", caption: "Volleyball on court", image: "Volleyball match", ratio: "portrait" },
  { id: "g9", category: "Classroom", caption: "Group activity", image: "Classroom group work", ratio: "square" },
  { id: "g10", category: "Celebrations", caption: "Prize distribution", image: "Prize distribution", ratio: "landscape" },
  { id: "g11", category: "Cultural Activities", caption: "Art exhibition", image: "Art exhibition", ratio: "portrait" },
  { id: "g12", category: "Student Activities", caption: "Science project day", image: "Science project", ratio: "square" },
];
