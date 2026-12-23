import LandingNavbar from "./landing-navbar";
import HeroSection from "./hero-section";
import WorkspaceShowcase from "./workspace-showcase";
import FeaturesBento from "./features-bento";
import ContactSection from "./contact-section";
import PreFooterCta from "./pre-footer-cta";
import LandingFooter from "./landing-footer";

export default function LandingPage() {
  return (
    <div
      data-landing-snap
      className="min-h-screen overflow-x-clip bg-[#0A0A0A] text-[#FAFAFA] selection:bg-white selection:text-[#0A0A0A]"
    >
      <LandingNavbar />
      <main>
        <HeroSection />
        <FeaturesBento />
        <WorkspaceShowcase />
        <ContactSection />
        <PreFooterCta />
      </main>
      <LandingFooter />
    </div>
  );
}
