/**
 * The school's facts, in one place. Links built from them (tel:, wa.me,
 * maps, mailto) live in src/lib/contact.ts.
 * Replace / confirm any field marked CONFIGURABLE before publishing.
 */

export const school = {
  name: "Rightway Matriculation School",
  trust: "Alhidhaya Educational Trust",
  /** Year the school was founded. Confirmed by the owner on 8 Nov 2026. */
  founded: 2011,

  timings: {
    label: "8:50 AM – 4:10 PM",
    days: "Monday – Saturday", // CONFIGURABLE — confirm working days
  },

  contact: {
    // VERIFY phone before publishing.
    phone: "+91 77080 50500",
    /** The office number as digits, country code first (tel: links). */
    phoneDigits: "917708050500",
    // CONFIRM WITH THE SCHOOL: WhatsApp is assumed to be on the same number as
    // the office phone (v3/v4 make the same assumption and are awaiting the
    // same confirmation). Digits only, country code first, for wa.me links.
    whatsappDigits: "917708050500",
    email: "rightwayislamicschool@gmail.com",
    addressLines: [
      "Flat No. 93, 94, 95, Rightway 2nd Street",
      "Nethaji Nagar, Avaniyapuram",
      "Madurai – 625012, Tamil Nadu, India",
    ],
    // Google Maps query — safe to embed without an API key.
    mapQuery:
      "Rightway Matriculation School, Avaniyapuram, Madurai, Tamil Nadu 625012",
  },

  // Only verified statistics, shown as written. ("100% Commitment to Holistic
  // Development" was removed: it is a statement of approach, not a measured
  // number, and a number-shaped claim needed a disclaimer under it.)
  stats: {
    students: { figure: "300+", label: "Students" },
    teachers: { figure: "50+", label: "Teachers" },
    classes: { figure: "LKG–X", label: "Classes offered" },
  },

  philosophy: [
    {
      key: "academics",
      title: "Academic Excellence",
      body: "Building strong foundations through structured learning, curiosity and academic development.",
    },
    {
      key: "islamic",
      title: "Islamic Studies & Moral Values",
      body: "Nurturing faith, discipline, compassion and ethical responsibility through Islamic education.",
    },
    {
      key: "holistic",
      title: "Holistic Development",
      body: "Encouraging creativity, physical fitness, teamwork and leadership through co-curricular activities.",
    },
  ],

  // Temporary & CONFIGURABLE until the Principal approves the final text.
  principal: {
    name: "The Principal", // CONFIGURABLE — do not publish a name without approval
    designation: "Principal, Rightway Matriculation School",
    isTemporary: true,
    message: [
      "At Rightway Matriculation School, we believe that education is not merely about academic excellence but also about building strong character, moral values and responsible individuals.",
      "Our approach combines quality academic education, Islamic studies and co-curricular activities to nurture students intellectually, spiritually, physically and socially.",
      "We strive to create an environment where every child discovers their potential, develops confidence, embraces discipline and grows with knowledge and values.",
      "Our mission is to prepare students to become knowledgeable, compassionate and responsible members of society.",
    ],
  },
} as const;

export type PhilosophyKey = (typeof school.philosophy)[number]["key"];

export const vision =
  "To provide meaningful education that develops knowledgeable, responsible and well-rounded individuals grounded in strong values.";

export const mission =
  "To combine academic excellence, Islamic education, moral values and co-curricular experiences so that every student grows intellectually, spiritually, physically and socially.";

export const academicStages = [
  {
    key: "kg",
    level: "Foundational",
    title: "Kindergarten",
    classes: "LKG & UKG",
    body: "A warm, play-based start where young learners build language, numeracy and social confidence through guided discovery.",
  },
  {
    key: "primary",
    level: "Building Blocks",
    title: "Primary Education",
    classes: "Classes I – V",
    body: "Structured learning that strengthens reading, reasoning and curiosity, supported by attentive teacher guidance.",
  },
  {
    key: "middle",
    level: "Deepening",
    title: "Middle School",
    classes: "Classes VI – VIII",
    body: "Subject depth and independent thinking take shape, with values and discipline woven through daily learning.",
  },
  {
    key: "secondary",
    level: "Preparation",
    title: "Secondary Education",
    classes: "Classes IX & X",
    body: "Focused preparation for the Matriculation stage, developing confidence, study skills and academic maturity.",
  },
];
