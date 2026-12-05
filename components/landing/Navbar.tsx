"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/store";

export function Navbar() {
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const consoleHref = hasHydrated && isAuthenticated ? "/overview" : "/login";

	return (
		<header className="absolute top-0 left-0 z-20 w-full">
			<div className="mx-auto grid h-17 w-[min(100%-32px,560px)] grid-cols-[auto_1fr_auto] items-center md:h-19 md:w-[min(1180px,calc(100%-48px))] md:grid-cols-[auto_minmax(0,1fr)_auto]">
				<Link
					className="inline-flex items-center gap-2.5 text-sm font-bold tracking-[-0.035em] text-slate-50 no-underline"
					href="/"
					aria-label="GardaVolt home"
				>
					<Image
						className="rounded-[7px] border border-white/8 bg-[#0D131D]"
						src="/icon.svg"
						width={30}
						height={30}
						alt=""
						unoptimized
					/>
					<span className="hidden sm:inline">GardaVolt</span>
				</Link>

				<nav
					className="hidden items-center justify-center gap-6 md:flex"
					aria-label="Landing page sections"
				>
					{[
						{ href: "#architecture", label: "Architecture" },
						{ href: "#capabilities", label: "Capabilities" },
						{ href: "#hardware", label: "Hardware & MQTT" },
						{ href: "#faq", label: "FAQ" },
					].map((item) => (
						<a
							key={item.href}
							href={item.href}
							className="relative text-xs font-semibold text-[#AEB9C7] no-underline transition-colors duration-200 after:absolute after:right-0 after:-bottom-1.75 after:left-0 after:h-px after:origin-right after:scale-x-0 after:bg-sky-400 after:transition-transform after:duration-200 hover:text-slate-50 hover:after:origin-left hover:after:scale-x-100"
						>
							{item.label}
						</a>
					))}
				</nav>

				<nav
					className="col-start-3 flex items-center justify-end gap-4"
					aria-label="Account navigation"
				>
					<Link
						className="hidden text-xs font-semibold text-[#AEB9C7] no-underline transition-colors duration-200 hover:text-slate-50 md:inline"
						href={consoleHref}
					>
						Sign In
					</Link>
					<Link
						className="inline-flex min-h-9 items-center justify-center rounded-full border border-amber-500 bg-amber-500 px-3 text-[11px] font-extrabold text-[#181006] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-600 hover:bg-amber-600 md:min-h-9.5 md:px-4"
						href={consoleHref}
					>
						Open BMS Console
					</Link>
				</nav>
			</div>
		</header>
	);
}
