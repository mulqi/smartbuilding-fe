import type { ReactNode } from "react";

export default function MarketingLayout({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen overflow-x-hidden bg-[#06090E] text-slate-50 antialiased">
			{children}
		</div>
	);
}
