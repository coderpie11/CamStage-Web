import { Navigation } from "@/components/Navigation";
import { StudioSpotlight } from "@/components/effects/StudioSpotlight";
import { FluidProvider } from "@/components/effects/FluidCanvas";
import { Hero } from "@/components/Hero";
import { ProofStrip } from "@/components/ProofStrip";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { PrivacySection } from "@/components/PrivacySection";
import { DownloadHub } from "@/components/DownloadHub";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import "@/styles/explore.css";

import { LayerPeelScroll } from "@/components/LayerPeelScroll";
import { CreatorStory } from "@/components/CreatorStory";
import { WorkflowSection } from "@/components/WorkflowSection";

import { InteractiveStage } from "@/components/InteractiveStage";
import { MediaTrailBand } from "@/components/MediaTrailBand";

export default function Page() {
  return (
    <FluidProvider>
      <StudioSpotlight />
      <Navigation />
      <main id="top">
        <Hero />
        <ProofStrip />
        <LayerPeelScroll />
        <CreatorStory />
        <WorkflowSection />
        <InteractiveStage />
        <MediaTrailBand />
        <ScreenshotGallery />
        <PrivacySection />
        <DownloadHub />
        <FaqSection />
        <Footer />
      </main>
    </FluidProvider>
  );
}
