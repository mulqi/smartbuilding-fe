import { BentoArchitecture } from "@/components/landing/BentoArchitecture";
import { DomainStrip } from "@/components/landing/DomainStrip";
import { FeaturesGrid } from "@/components/landing/FeaturesGrid";
import { Footer } from "@/components/landing/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { Navbar } from "@/components/landing/Navbar";
import { TechnicalFaq } from "@/components/landing/TechnicalFaq";

export default function MarketingHomePage() {
	return (
		<>
			<Navbar />
			<main>
				<HeroSection />
				<FeaturesGrid />
				<DomainStrip />
				<BentoArchitecture />
				<TechnicalFaq />
			</main>
			<Footer />
		</>
	);
}
