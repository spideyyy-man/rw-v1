export type Facility = {
  key: string;
  title: string;
  category: "Sports" | "Martial Arts" | "Creative" | "Co-Curricular";
  summary: string;
  description: string;
  /** Placeholder label; swap with a real photo path when available. */
  image: string;
};

export const facilities: Facility[] = [
  {
    key: "silambam",
    title: "Silambam",
    category: "Martial Arts",
    summary: "Traditional Tamil martial art",
    description:
      "Students learn discipline, focus and agility through Silambam, a traditional Tamil martial art that builds coordination and cultural pride.",
    image: "Silambam practice",
  },
  {
    key: "karate",
    title: "Karate",
    category: "Martial Arts",
    summary: "Discipline & self-defence",
    description:
      "Structured Karate training develops strength, self-defence skills, confidence and respect under qualified guidance.",
    image: "Karate training",
  },
  {
    key: "gymnastics",
    title: "Gymnastics",
    category: "Sports",
    summary: "Balance, strength & flexibility",
    description:
      "Gymnastics sessions improve flexibility, balance and body control while encouraging perseverance and courage.",
    image: "Gymnastics session",
  },
  {
    key: "arts",
    title: "Arts & Creativity",
    category: "Creative",
    summary: "Imagination in motion",
    description:
      "Drawing, craft and creative expression give students space to imagine, create and communicate ideas with confidence.",
    image: "Arts and creativity",
  },
  {
    key: "badminton",
    title: "Badminton",
    category: "Sports",
    summary: "Agility & precision",
    description:
      "Badminton builds speed, reflexes and sporting spirit through friendly practice and inter-class play.",
    image: "Badminton court",
  },
  {
    key: "volleyball",
    title: "Volleyball",
    category: "Sports",
    summary: "Teamwork on court",
    description:
      "Volleyball teaches teamwork, communication and healthy competition while keeping students active and energised.",
    image: "Volleyball match",
  },
  {
    key: "eca",
    title: "Extra-Curricular Activities",
    category: "Co-Curricular",
    summary: "Beyond the classroom",
    description:
      "A range of co-curricular activities helps every student discover talents, build confidence and develop essential life skills.",
    image: "Student activities",
  },
];
