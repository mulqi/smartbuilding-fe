"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/store";

export function Navbar() {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const consoleHref = hasHydrated && isAuthenticated ? "/overview" : "/login";

	return (
		<header className="landing-header">
			<div className="landing-nav-shell">
				<Link className="landing-brand" href="/" aria-label="GardaVolt home">
					<Image src="/icon.svg" width={30} height={30} alt="" unoptimized />
					<span>GardaVolt</span>
				</Link>

				<nav className="landing-nav-links" aria-label="Landing page sections">
					<a href="#architecture">Architecture</a>
					<a href="#capabilities">Capabilities</a>
					<a href="#hardware">Hardware &amp; MQTT</a>
					<a href="#faq">FAQ</a>
				</nav>

				<nav className="landing-nav-actions" aria-label="Account navigation">
					<Link className="landing-signin" href={consoleHref}>Sign In</Link>
					<Link className="landing-pill landing-pill-small" href={consoleHref}>
						Open BMS Console
					</Link>
				</nav>
		 </div>
		</header>
	);
}
