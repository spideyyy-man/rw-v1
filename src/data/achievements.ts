/**
 * Achievements are DATA-DRIVEN and CONFIGURABLE.
 * Fields are intentionally left blank ("") where real details are unknown.
 * Do NOT invent medals, ranks, years or awards. Student names are never
 * stored or shown (children's privacy).
 * The school will supply verified values.
 */

export type Achievement = {
  key: string;
  category: string;
  title: string;
  competition: string;
  year: string;
  award: string;
  summary: string;
  image: string;
};

export const achievements: Achievement[] = [
  {
    key: "wushu",
    category: "Martial Arts",
    title: "National Wushu Achievements",
    competition: "", // CONFIGURABLE
    year: "", // CONFIGURABLE
    award: "", // CONFIGURABLE
    summary:
      "Our students have represented the school in Wushu at the national level, reflecting dedication, discipline and sporting excellence.",
    image: "National Wushu achievement",
  },
  {
    key: "grappling",
    category: "Martial Arts",
    title: "National Grappling Achievements",
    competition: "",
    year: "",
    award: "",
    summary:
      "Participation in national Grappling competitions showcases the strength, resilience and competitive spirit of our students.",
    image: "National Grappling achievement",
  },
  {
    key: "science",
    category: "Academics",
    title: "Science Exhibition Achievements",
    competition: "",
    year: "",
    award: "",
    summary:
      "Students have presented creative, inquiry-driven projects at science exhibitions, demonstrating curiosity and scientific thinking.",
    image: "Science exhibition project",
  },
];

// (The sentence "Verified details ... will be published as the school
// confirms them" was removed: the public page never promises future content.
// Details appear on the cards automatically once the fields above are filled.)
export const achievementsIntro =
  "Our students are encouraged to explore their abilities, participate in competitions and pursue excellence beyond the classroom.";
