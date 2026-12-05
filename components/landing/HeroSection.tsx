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
