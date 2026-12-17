import type { ReactNode } from "react";
import { Navbar, Footer } from "@/components/landing";
import "./marketing.css";

export default function MarketingLayout({ children }: { children: ReactNode }) {
	return (
		<div className="marketing">
			<a className="sr-only focus:not-sr-only" href="#konten">
				Lewati navigasi
			</a>
			<Navbar />
			<main id="konten">{children}</main>
			<Footer />
		</div>
	);
}
