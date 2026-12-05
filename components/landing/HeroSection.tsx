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
		<section className="landing-hero" aria-labelledby="landing-hero-title">
			<div className="landing-hero-glow" aria-hidden="true" />
			<svg
				className="landing-hero-schematic"
				viewBox="0 0 1440 780"
				fill="none"
				preserveAspectRatio="xMidYMin slice"
				aria-hidden="true"
			>
				<defs>
					<linearGradient id="hero-amber-trace" x1="0" y1="0" x2="1" y2="0">
						<stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
						<stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
						<stop offset="100%" stopColor="#FBBF24" stopOpacity="0.12" />
					</linearGradient>
					<linearGradient id="hero-blue-trace" x1="1" y1="0" x2="0" y2="0">
						<stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
						<stop offset="45%" stopColor="#38BDF8" stopOpacity="0.45" />
						<stop offset="100%" stopColor="#0284C7" stopOpacity="0.12" />
					</linearGradient>
				</defs>

				{/* Architectural registration crosshairs */}
				<g stroke="#94A3B8" strokeOpacity="0.24" strokeWidth="1">
					<path d="M120 112v16m-8-8h16M1320 112v16m-8-8h16M120 568v16m-8-8h16M1320 568v16m-8-8h16" />
				</g>

				{/* Left flank: ESP32 controller & relay bus traces */}
				<g>
					<path
						d="M28 214h118l32 32h78v54h44"
						stroke="url(#hero-amber-trace)"
						strokeWidth="1.25"
					/>
					<path
						d="M16 254h98l26 26h58"
						stroke="#F59E0B"
						strokeOpacity="0.22"
						strokeWidth="1"
						strokeDasharray="4 6"
					/>
					<path
						d="M44 378h138l28-28h64"
						stroke="#38BDF8"
						strokeOpacity="0.2"
						strokeWidth="1"
					/>
					{/* ESP32 IC footprint */}
					<rect
						x="148"
						y="264"
						width="64"
						height="64"
						rx="4"
						fill="#0D131D"
						fillOpacity="0.55"
						stroke="#F59E0B"
						strokeOpacity="0.32"
						strokeWidth="1.1"
					/>
					<rect
						x="162"
						y="278"
						width="36"
						height="36"
						rx="2"
						stroke="#FBBF24"
						strokeOpacity="0.24"
						strokeWidth="1"
					/>
					{/* IC pins */}
					<path
						d="M140 278h8m-8 12h8m-8 12h8m-8 12h8M212 278h8m-8 12h8m-8 12h8m-8 12h8"
						stroke="#F59E0B"
						strokeOpacity="0.35"
						strokeWidth="1.2"
					/>
					{/* Relay contact symbols */}
					<path
						d="M96 420h48l16-12m10 12h44"
						stroke="#F59E0B"
						strokeOpacity="0.28"
						strokeWidth="1.2"
					/>
					<circle cx="144" cy="420" r="2.5" fill="#FBBF24" fillOpacity="0.55" />
					<circle cx="170" cy="420" r="2.5" fill="#F59E0B" fillOpacity="0.4" />
					<circle cx="300" cy="300" r="3" fill="#F59E0B" fillOpacity="0.45" />
					<circle cx="274" cy="350" r="2.5" fill="#38BDF8" fillOpacity="0.45" />
					<text
						x="148"
						y="346"
						fill="#94A3B8"
						fillOpacity="0.42"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="9"
						letterSpacing="1.6"
					>
						ESP32 // RELAY BUS
					</text>
				</g>

				{/* Right flank: MQTT packet & telemetry bus traces */}
				<g>
					<path
						d="M1412 224h-122l-30 30h-74v48h-46"
						stroke="url(#hero-blue-trace)"
						strokeWidth="1.25"
					/>
					<path
						d="M1424 264h-98l-28 28h-60"
						stroke="#38BDF8"
						strokeOpacity="0.22"
						strokeWidth="1"
						strokeDasharray="4 6"
					/>
					<path
						d="M1396 382h-134l-32-32h-62"
						stroke="#F59E0B"
						strokeOpacity="0.2"
						strokeWidth="1"
					/>
					{/* MQTT broker terminal block */}
					<rect
						x="1228"
						y="268"
						width="64"
						height="64"
						rx="4"
						fill="#0D131D"
						fillOpacity="0.55"
						stroke="#38BDF8"
						strokeOpacity="0.32"
						strokeWidth="1.1"
					/>
					<circle
						cx="1260"
						cy="300"
						r="14"
						stroke="#38BDF8"
						strokeOpacity="0.26"
						strokeWidth="1"
					/>
					<path
						d="M1246 300h28m-14-14v28"
						stroke="#38BDF8"
						strokeOpacity="0.24"
						strokeWidth="1"
					/>
					<circle cx="1260" cy="300" r="3" fill="#38BDF8" fillOpacity="0.6" />
					{/* Signal terminals */}
					<circle cx="1140" cy="302" r="3" fill="#38BDF8" fillOpacity="0.45" />
					<circle cx="1168" cy="350" r="2.5" fill="#F59E0B" fillOpacity="0.45" />
					<path
						d="M1226 420h44l14 10h48"
						stroke="#38BDF8"
						strokeOpacity="0.24"
						strokeWidth="1.2"
					/>
					<circle cx="1270" cy="420" r="2.5" fill="#38BDF8" fillOpacity="0.5" />
					<text
						x="1192"
						y="350"
						fill="#94A3B8"
						fillOpacity="0.42"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="9"
						letterSpacing="1.6"
					>
						MQTT :1883 // RX
					</text>
				</g>
			</svg>
			<div className="landing-horizon" aria-hidden="true" />
			<div className="landing-container landing-hero-inner">
				<Reveal delay={0.05}>
					<p className="landing-eyebrow">Industrial IoT Building Management System</p>
				</Reveal>
				<Reveal delay={0.12}>
					<h1 id="landing-hero-title">
						IoT Building Management System for Real-Time Energy &amp; Relay Control
					</h1>
				</Reveal>
				<Reveal delay={0.19}>
					<p className="landing-hero-copy">
						Centralize multi-floor lighting and power-outlet control with ESP32
						controller nodes, weekday schedules, live node status, and hourly energy
						telemetry.
					</p>
				</Reveal>
				<Reveal delay={0.26}>
					<div className="landing-hero-actions">
						<a className="landing-pill" href="#architecture">
							Explore IoT Architecture
						</a>
						<Link className="landing-pill landing-pill-secondary" href={consoleHref}>
							Sign In
						</Link>
					</div>
				</Reveal>
				<Reveal className="landing-hero-preview" delay={0.34}>
					<HeroTelemetryPreview />
				</Reveal>
			</div>
		</section>
	);
}
