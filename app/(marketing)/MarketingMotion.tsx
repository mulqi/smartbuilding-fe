"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let initialized = false;

export function MarketingMotion() {
	const pathname = usePathname();
	useEffect(() => {
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let mounted = true;
		async function activate() {
			if (motion.matches) return;
			const { default: aos } = await import("aos");
			if (!mounted || motion.matches) return;
			if (initialized) {
				aos.refreshHard();
				return;
			}
			aos.init({ once: true, offset: 24, duration: 400, disableMutationObserver: true });
			initialized = true;
		}
		void activate();
		motion.addEventListener("change", activate);
		return () => {
			mounted = false;
			motion.removeEventListener("change", activate);
		};
	}, [pathname]);
	return null;
}
