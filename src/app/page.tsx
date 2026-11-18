import { LearningJourney } from "@/components/home/LearningJourney";
import { Introduction } from "@/components/home/Introduction";
import { Statistics } from "@/components/home/Statistics";
import { FacilitiesPreview } from "@/components/home/FacilitiesPreview";
import { AchievementsPreview } from "@/components/home/AchievementsPreview";
import { PrincipalMessage } from "@/components/home/PrincipalMessage";
import { GalleryPreview } from "@/components/home/GalleryPreview";
import { AdmissionCTA } from "@/components/home/AdmissionCTA";
import { ContactSection } from "@/components/home/ContactSection";

export default function HomePage() {
  return (
    <>
      {/* Signature scroll-driven experience (replaces the static hero,
          and folds in the academics + philosophy narrative) */}
      <LearningJourney />
      <Introduction />
      <Statistics />
      <FacilitiesPreview />
      <AchievementsPreview />
      <PrincipalMessage />
      <GalleryPreview />
      <AdmissionCTA />
      <ContactSection />
    </>
  );
}
