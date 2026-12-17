import { DomainStrip } from "@/components/landing";
import { pageMetadata } from "@/lib";
export const metadata = pageMetadata("/architecture");
export default function ArchitecturePage() {
	return <DomainStrip expanded />;
}
