"use client";

import Link from "next/link";
import { useAuthStore } from "@/store";
import { HeroTelemetryPreview } from "./HeroTelemetryPreview";
import { Reveal } from "./MotionPrimitives";

export function HeroSection() {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const consoleHref = hasHydrated && isAuthenticated ? "/overview" : "/login";

	return (
		<section
			className="relative min-h-[880px] overflow-hidden border-b border-white/[0.08] bg-[#06090E] pt-32 pb-24 md:pt-36"
			aria-labelledby="landing-hero-title"
		>
			{/* Subtle, controlled ambient radial glow */}
			<div
				className="pointer-events-none absolute top-24 left-1/2 h-[340px] w-[min(860px,90vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.09)_0%,rgba(56,189,248,0.06)_45%,transparent_72%)] blur-2xl"
				aria-hidden="true"
			/>
			<div className="landing-horizon" aria-hidden="true" />

			<div className="relative z-10 mx-auto w-[min(1180px,calc(100%-32px))] text-center md:w-[min(1180px,calc(100%-48px))]">
				<Reveal delay={0.05}>
					<p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-sky-400/25 bg-sky-400/[0.06] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.1em] text-sky-300 uppercase">
						<span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.5)]" />
						Industrial IoT Building Management System
					</p>
				</Reveal>

				<Reveal delay={0.12}>
					<h1
						id="landing-hero-title"
						className="mx-auto max-w-[880px] text-[clamp(40px,6.2vw,74px)] font-semibold leading-[1.02] tracking-[-0.035em] text-slate-50 text-balance"
					>
						IoT Building Management System for Real-Time Energy &amp; Relay
						Control
					</h1>
				</Reveal>

				<Reveal delay={0.19}>
					<p className="mx-auto mt-6 max-w-[660px] text-sm leading-relaxed text-slate-400 md:text-base md:leading-[1.75]">
						Centralize multi-floor lighting and power-outlet control with ESP32
						controller nodes, weekday schedules, live node status, and hourly
						energy telemetry.
					</p>
				</Reveal>

				<Reveal delay={0.26}>
					<div className="mt-7 flex flex-wrap items-center justify-center gap-3">
						<a
							className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-amber-500 bg-amber-500 px-5 text-xs font-extrabold text-[#181006] transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-600 hover:bg-amber-600"
							href="#architecture"
						>
							Explore IoT Architecture
						</a>
						<Link
							className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/10 bg-transparent px-5 text-xs font-extrabold text-slate-50 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/40 hover:bg-white/[0.04]"
							href={consoleHref}
						>
							Sign In
						</Link>
					</div>
				</Reveal>

				<Reveal
					className="mx-auto mt-14 w-[min(820px,100%)] text-left"
					delay={0.34}
				>
					<HeroTelemetryPreview />
				</Reveal>
			</div>
		</section>
	);
}
