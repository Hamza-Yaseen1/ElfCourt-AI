import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/home/hero-section";
import { MeetTheElves } from "@/components/home/meet-the-elves";
import { HowItWorks } from "@/components/home/how-it-works";
import { FinalCta } from "@/components/home/final-cta";
import { FestiveParticles } from "@/components/common/festive-particles";
import { SoundToggle } from "@/components/common/sound-toggle";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-bg text-text">
      <FestiveParticles count={20} />
      <SoundToggle />
      <br />
      
      <main id="main-content" className="flex-1">
        <HeroSection />
        <MeetTheElves />
        <HowItWorks />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
