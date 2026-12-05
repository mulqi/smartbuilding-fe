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
			className="relative min-h-[860px] overflow-hidden border-b border-white/8 bg-[#05080D] pt-32 pb-24 md:pt-40"
			aria-labelledby="landing-hero-title"
		>
			{/* Architectural Night Skyscraper Backdrop + Deep Vignette */}
			<div
				className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 mix-blend-luminosity"
				style={{
					backgroundImage: `url('/images/hero-building.jpg')`,
				}}
				aria-hidden="true"
			/>
			{/* Radial & Linear Vignette Fade to Obsidian */}
			<div
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_28%,rgba(14,165,233,0.16)_0%,rgba(5,8,13,0.82)_65%,#05080D_100%)]"
				aria-hidden="true"
			/>
			<div
				className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#05080D] to-transparent"
				aria-hidden="true"
			/>

			<div className="relative z-10 mx-auto w-[min(1180px,calc(100%-32px))] text-center md:w-[min(1180px,calc(100%-48px))]">
				{/* Editorial Headline (2 clean lines + curved accent underline) */}
				<Reveal delay={0.08}>
					<h1
						id="landing-hero-title"
						className="mx-auto max-w-[820px] text-[clamp(38px,5.6vw,68px)] font-semibold leading-[1.12] tracking-[-0.03em] text-white"
					>
						Unleash Precision Control{" "}
						<span className="relative inline-block whitespace-nowrap text-cyan-300">
							Over Building Energy
							{/* Hand-crafted curved arc accent */}
							<svg
								className="pointer-events-none absolute -bottom-2.5 left-0 h-3.5 w-full text-cyan-400"
								viewBox="0 0 320 14"
								fill="none"
								preserveAspectRatio="none"
								aria-hidden="true"
							>
								<path
									d="M3 11.5C82 3.5 224 2.5 317 9.5"
									stroke="currentColor"
									strokeWidth="3.2"
									strokeLinecap="round"
								/>
							</svg>
						</span>
					</h1>
				</Reveal>

				{/* Concise Subtitle */}
				<Reveal delay={0.16}>
					<p className="mx-auto mt-7 max-w-[580px] text-sm leading-[1.75] text-slate-300/90 md:text-[15px]">
						Centralize multi-floor lighting and power-outlet relays with ESP32
						controller nodes, automated weekday schedules, and real-time hourly
						energy telemetry.
					</p>
				</Reveal>

				{/* Dual CTA Buttons matching Dribbble Reference */}
				<Reveal delay={0.24}>
					<div className="mt-9 flex flex-wrap items-center justify-center gap-5">
						<Link
							className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 px-8 text-xs font-bold tracking-wide text-[#041017] shadow-[0_8px_28px_rgba(34,211,238,0.28)] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110"
							href={consoleHref}
						>
							Launch Console
						</Link>

						<a
							className="group inline-flex items-center gap-3 text-xs font-semibold text-slate-200 no-underline transition-colors hover:text-white"
							href="#architecture"
						>
							<span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-sm transition-transform duration-200 group-hover:scale-105 group-hover:border-cyan-400/50 group-hover:bg-cyan-400/15">
								<svg
									className="ml-0.5 h-3.5 w-3.5 fill-white"
									viewBox="0 0 16 16"
									aria-hidden="true"
								>
									<path d="M4 2.8v10.4L13 8 4 2.8Z" />
								</svg>
							</span>
							<span>Explore Architecture</span>
						</a>
					</div>
				</Reveal>

				{/* Interactive Hardware Preview */}
				<Reveal
					className="mx-auto mt-16 w-[min(860px,100%)] text-left"
					delay={0.32}
				>
					<HeroTelemetryPreview />
				</Reveal>
			</div>
		</section>
	);
}
