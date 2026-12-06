"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const TelemetryPreview = dynamic(
	() => import("./HeroTelemetryPreview").then((module) => module.HeroTelemetryPreview),
	{
		loading: () => <div className="min-h-72 rounded-xl border border-white/9 bg-[#0B111B]" aria-hidden="true" />,
	},
);

export function DeferredTelemetryPreview() {
	const containerRef = useRef<HTMLDivElement>(null);
	const [shouldLoad, setShouldLoad] = useState(false);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setShouldLoad(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "200px" },
		);
		observer.observe(container);
		return () => observer.disconnect();
	}, []);

	return <div ref={containerRef}>{shouldLoad ? <TelemetryPreview /> : <div className="min-h-72 rounded-xl border border-white/9 bg-[#0B111B]" aria-hidden="true" />}</div>;
}
