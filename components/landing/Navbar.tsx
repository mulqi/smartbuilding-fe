"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/store";

export function Navbar() {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const consoleHref = hasHydrated && isAuthenticated ? "/overview" : "/login";

	return (
		<header className="absolute top-0 left-0 z-30 w-full">
			<div className="mx-auto flex h-20 w-[min(1180px,calc(100%-32px))] items-center justify-between md:w-[min(1180px,calc(100%-48px))]">
				{/* Brand Logo */}
				<Link
					className="inline-flex items-center gap-3 text-sm font-bold tracking-wider text-white uppercase no-underline"
					href="/"
					aria-label="GardaVolt home"
				>
					<Image
						className="rounded-lg border border-cyan-400/30 bg-[#0B121C] p-0.5"
						src="/icon.svg"
						width={32}
						height={32}
						alt=""
						unoptimized
					/>
					<div className="flex flex-col leading-none">
						<span className="text-[13px] font-extrabold tracking-[0.14em] text-slate-50">
							GARDAVOLT
						</span>
						<span className="mt-0.5 font-mono text-[9px] font-medium tracking-[0.2em] text-cyan-400/80">
							BUILDING OS
						</span>
					</div>
				</Link>

				{/* Center Links */}
				<nav
					className="hidden items-center gap-8 md:flex"
					aria-label="Landing page sections"
				>
					{[
						{ href: "#architecture", label: "Architecture", active: true },
						{ href: "#capabilities", label: "Capabilities", active: false },
						{ href: "#hardware", label: "Hardware & MQTT", active: false },
						{ href: "#faq", label: "FAQ", active: false },
					].map((item) => (
						<a
							key={item.href}
							href={item.href}
							className={`relative py-1 text-xs font-medium tracking-wide no-underline transition-colors ${
								item.active
									? "text-white after:absolute after:-bottom-1.5 after:left-1/2 after:h-1 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-cyan-400"
									: "text-slate-400 hover:text-white"
							}`}
						>
							{item.label}
						</a>
					))}
				</nav>

				{/* Right Actions */}
				<div className="flex items-center gap-4">
					<Link
						className="hidden text-xs font-medium text-slate-300 no-underline transition-colors hover:text-white sm:inline"
						href={consoleHref}
					>
						Sign In
					</Link>
					<Link
						className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-xs font-bold text-[#060B12] shadow-[0_0_24px_rgba(255,255,255,0.14)] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-50"
						href={consoleHref}
					>
						Open Console
					</Link>
				</div>
			</div>
		</header>
	);
}
