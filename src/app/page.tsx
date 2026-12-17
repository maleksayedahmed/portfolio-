import { getPortfolioData } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { WorkSection } from "@/components/WorkSection";
import { VisualAnalyticsSection } from "@/components/VisualAnalyticsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { AboutReviewsSection } from "@/components/AboutReviewsSection";
import { ContactSection } from "@/components/ContactSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Navbar profile={data.profile} />
      <main>
        <HeroSection profile={data.profile} />
        <WorkSection projects={data.projects} />
        <VisualAnalyticsSection
          projects={data.projects}
          domainRadar={data.domainRadar}
        />
        <ExperienceSection
          experiences={data.experiences}
          profile={data.profile}
        />
        <CapabilitiesSection
          capabilities={data.capabilities}
          profile={data.profile}
        />
        <AboutReviewsSection profile={data.profile} />
        <ContactSection profile={data.profile} />
      </main>
    </div>
  );
}
