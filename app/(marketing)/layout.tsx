import type { ReactNode } from "react";
import "@/components/landing/landing.css";

export default function MarketingLayout({
	children,
}: Readonly<{ children: ReactNode }>) {
	return <div className="marketing-root" data-theme="landing-dark">{children}</div>;
}
