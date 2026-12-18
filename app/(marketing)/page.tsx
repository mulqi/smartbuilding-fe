import { Benefits, HeroSection, FeaturesGrid, DomainStrip, TechnicalFaq } from "@/components/landing";
import {
	organizationSchema,
	softwareApplicationSchema,
	faqPageSchema,
	serializeJsonLd,
	pageMetadata,
} from "@/lib";

export const metadata = pageMetadata("/");
export default function MarketingHomePage() {
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: serializeJsonLd({
						"@context": "https://schema.org",
						"@graph": [organizationSchema(), softwareApplicationSchema(), faqPageSchema()],
					}),
				}}
			/>
			<HeroSection />
			<Benefits />
			<FeaturesGrid />
			<DomainStrip />
			<TechnicalFaq />
		</>
	);
}
