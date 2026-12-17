import { FeaturesGrid } from "@/components/landing";
import { pageMetadata } from "@/lib";
export const metadata = pageMetadata("/features");
export default function FeaturesPage() {
	return <FeaturesGrid expanded />;
}
